import type { ComponentProps, MouseEvent, ReactElement, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { defineVariants, formatShortcut, navRailSpec, useControllable, useDirection, useStrings, type IconName, type KitStrings, type MenuItem, type NavItem } from "@antfabric/ui-core";
import { usePlatform } from "../../platform";
import { Icon } from "../../lib/icon";
import { useInteraction } from "../../lib/interaction";
import { MenuRows } from "../../lib/menu-rows";
import { PartClasses } from "../../lib/part-classes";
import { useRovingKeys } from "../../lib/roving";
import { cn } from "../../lib/utils";
import { Avatar, type AvatarIdentity, type AvatarPresence } from "../display/avatar";
import { Badge } from "../display/badge";
import { Button } from "../actions/button";
import { Kbd } from "../display/kbd";
import { Tooltip, TooltipContent, TooltipTrigger } from "../overlays/tooltip";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "../overlays/dropdown-menu";
import { SidebarGroup, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "./sidebar";
import { useAppShell } from "./app-shell";

const navRail = defineVariants(navRailSpec, { merge: cn });

/** The parts a product styles through `classNames`, by the `data-slot` each draws. */
export type NavRailSlot = keyof typeof navRailSpec.slots;
type Classes = Record<NavRailSlot, string>;

/** flat: the destinations, one level (variant 1). drill-in: a destination lists its sections in the rail, under its icon (variant 2). */
export type NavRailVariant = "flat" | "drill-in";

/** drill-in: the destinations, or the active destination's sections. */
export type NavRailLevel = "menu" | "sections";

/** A destination (or a section) of the rail: a `NavItem`, plus where it links and the group it is listed under. */
export interface NavRailItem extends NavItem {
  /** A real link: the row is an `<a href>`, so it opens in a new tab and copies as a link. With `onActiveChange` passed, a plain click is the
   *  app's to route (the browser does not follow it); without it, the browser goes there. */
  href?: string;
  /** The heading it is listed under (Workspace, Connect): consecutive destinations with one `group` are one labelled group. Collapsed, the
   *  heading is a short line. */
  group?: string;
  sections?: NavRailItem[];
}

export interface NavRailProps extends Omit<ComponentProps<"nav">, "children" | "title"> {
  /** flat: one list of destinations. drill-in: pressing a destination moves its icon to the top and lists its sections. */
  variant?: NavRailVariant;
  /** 248px with labels, or 64px of icons. The sidebar button in the title bar or the web top bar sets it; remembered per device. */
  expanded?: boolean;
  /** The rail was opened or closed by its own chevron (shown only while this is passed): the width it leaves with. */
  onExpandedChange?: (expanded: boolean) => void;
  /** The logo without its brand tile: the mark alone. */
  bareLogo?: boolean;
  /** The mark in the lockup tile. A string is drawn as the tile's glyph; an element is drawn bare in the tile. Leave it out for no tile. */
  logo?: ReactNode;
  /** The wordmark beside the tile while expanded. With no `logo` and no `title`, the lockup is not drawn at the menu level. */
  title?: string;
  /** The key of the destination the lockup opens; its name is that destination's label, else the key itself. Default: the first destination. */
  home?: string;
  /** The signed-in workspace, drawn under the lockup when expanded. It opens the workspace switcher. Empty draws no chip. */
  workspace?: string;
  /** The key of the row that carries the pill. A key no destination has marks none. */
  active?: string;
  /** drill-in: the active destination's sections with its icon at the top (sections, where the rail rests), or the destinations (menu). */
  level?: NavRailLevel;
  /** drill-in: the current section of the active destination. When it names none of them, the first is current. */
  section?: string;
  /** In rail order. A destination's `sections` are what drill-in lists; its `group` heads the destinations listed under it. */
  destinations?: NavRailItem[];
  /** Draws the Search row (its field while expanded). */
  search?: boolean;
  searchKeys?: string;
  /** The rows above the profile: notifications, a bug report. A badge counts as it does on a destination, but expanded it reads "{label} · {count}" with no pill. */
  utilities?: NavItem[];
  /** The person's name, in the profile button. Empty draws no profile button. */
  userName?: string;
  email?: string;
  /** The line under the name while expanded, such as a role. Empty shows `email`. */
  userDetail?: string;
  /** The profile button's menu (Account, Settings, Sign out): the rail opens it itself. Empty, the button calls `onProfile` and the app opens its own. */
  profileMenu?: MenuItem[];
  avatarSrc?: string;
  /** The colour of the profile's initials when there is no `avatarSrc`. */
  identity?: AvatarIdentity;
  presence?: AvatarPresence;
  /** A card above the bottom rows, such as an update notice. */
  notice?: ReactNode;
  onActiveChange?: (active: string) => void;
  onLevelChange?: (level: NavRailLevel) => void;
  onSectionChange?: (section: string) => void;
  onSearch?: () => void;
  /** A utility row was pressed: its item, whole. */
  onAction?: (item: NavItem) => void;
  onProfile?: () => void;
  /** A row of `profileMenu` was chosen: its item, whole. */
  onProfileMenuSelect?: (item: MenuItem) => void;
  onWorkspace?: () => void;
  /** The menu the workspace chip opens is open: the chip's `aria-expanded`. The app opens it from `onWorkspace`. */
  workspaceMenuOpen?: boolean;
  /** The menu the profile button opens is open: the button's `aria-expanded`. The app opens it from `onProfile`. */
  profileMenuOpen?: boolean;
  /** Classes over the column, merged over its own. */
  className?: string;
  /** Classes per part, by data-slot, merged over each part's own. */
  classNames?: Partial<Record<NavRailSlot, string>>;
  /** Overrides the built-in text for this instance. */
  strings?: Partial<KitStrings["nav-rail"]>;
}

/** An icon that is one of the rail's parts: the slot it draws and the classes the spec gives it. */
function PartIcon({ name, slot, p }: { name: IconName; slot: NavRailSlot; p: Classes }) {
  return (
    <PartClasses.Provider value={{ icon: { slot, className: p[slot] } }}>
      <Icon name={name} />
    </PartClasses.Provider>
  );
}


/** A press the app routes: the main button, no modifier key (a modified click still opens a tab or a window). */
const plainClick = (e: MouseEvent) => e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;

/** Collapsed, a control's name is a tooltip at its side; expanded, the words are there and the tooltip stays shut. */
function Named({ open, label, children }: { open: boolean; label: string; children: ReactElement }) {
  const dir = useDirection();
  // The tooltip keeps its own state, so it is controlled throughout (never flipping between controlled and not as the rail opens and closes).
  // Expanded it stays shut and forgets any hover, so collapsing never opens one the pointer has left.
  const [tip, setTip] = useState(false);
  useEffect(() => {
    if (open) setTip(false);
  }, [open]);
  return (
    <Tooltip open={!open && tip} onOpenChange={(next) => setTip(!open && next)}>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent side={dir === "rtl" ? "left" : "right"} sideOffset={10}>
        {label}
      </TooltipContent>
    </Tooltip>
  );
}

interface RowProps {
  item: NavRailItem;
  /** The row's accessible name: its label, and its count when it has one. */
  label: string;
  /** What the row reads expanded (a utility's "{label} · {count}"). */
  text: string;
  current?: boolean;
  /** drill-in, on the menu: the row opens its sections, which a chevron says on hover when expanded. */
  opens?: boolean;
  /** Prevent the browser following `href` on a plain click: the app routes it. */
  routed: boolean;
  /** Draw the count beside the words while expanded (a utility says it in its words instead). */
  countBeside?: boolean;
  unread: string;
  open: boolean;
  p: Classes;
  onPress: () => void;
}

/** One 36px row: a `SidebarMenuButton` (an `<a>` when the item links), its name a tooltip while collapsed. */
function RailRow({ item, label, text, current = false, opens = false, routed, countBeside = true, unread, open, p, onPress }: RowProps) {
  const ui = useInteraction();
  const dir = useDirection();
  const badge = item.badge ?? 0;
  const body = (
    <>
      {current ? <span aria-hidden data-slot="nav-rail-row-indicator" className={p["nav-rail-row-indicator"]} /> : null}
      <span data-slot="nav-rail-row-mark" className={p["nav-rail-row-mark"]}>
        <PartIcon name={item.icon} slot="nav-rail-row-icon" p={p} />
        {!open && badge > 0 && <Badge count={badge} max={item.max || 9} label={unread} className="absolute -top-1.75 start-2.5 whitespace-nowrap" />}
      </span>
      <span data-slot="nav-rail-row-label" className={p["nav-rail-row-label"]}>{text}</span>
      {open && countBeside && badge > 0 && <Badge count={badge} max={item.max || 9} label={unread} className="self-center" />}
      {opens && open && (ui.hovered || ui.focused) && <PartIcon name={dir === "rtl" ? "chevron-left" : "chevron-right"} slot="nav-rail-chevron" p={p} />}
    </>
  );
  const press = (e: MouseEvent) => {
    if (item.href && routed && plainClick(e)) e.preventDefault();
    onPress();
  };
  return (
    <SidebarMenuItem>
      <Named open={open} label={item.label}>
        <SidebarMenuButton
          asChild={!!item.href}
          isActive={current}
          data-slot="nav-rail-row"
          aria-label={label}
          onClick={press}
          {...ui.handlers}
          className={p["nav-rail-row"]}
        >
          {item.href ? <a href={item.href}>{body}</a> : body}
        </SidebarMenuButton>
      </Named>
    </SidebarMenuItem>
  );
}

/** Consecutive items with one `group`, in order: each run is a labelled group (an empty `group` is a group with no heading). */
function groupsOf(items: NavRailItem[]) {
  const out: { label: string; items: NavRailItem[] }[] = [];
  for (const item of items) {
    const label = item.group ?? "";
    const last = out[out.length - 1];
    if (last && last.label === label) last.items.push(item);
    else out.push({ label, items: [item] });
  }
  return out;
}

export function NavRail({
  variant = "flat",
  expanded,
  logo,
  bareLogo = false,
  title = "",
  home = "",
  workspace = "",
  active,
  level,
  section,
  destinations = [],
  search: showSearch = false,
  searchKeys = "Mod+K",
  utilities = [],
  userName = "",
  email = "",
  userDetail = "",
  profileMenu = [],
  avatarSrc = "",
  identity = "ink",
  presence = "active",
  notice,
  onExpandedChange,
  onActiveChange,
  onLevelChange,
  onSectionChange,
  onSearch,
  onAction,
  onProfile,
  onProfileMenuSelect,
  onWorkspace,
  workspaceMenuOpen = false,
  profileMenuOpen = false,
  className,
  classNames,
  strings,
  ref: givenRef,
  onKeyDown,
  ...rest
}: NavRailProps) {
  const s = useStrings("nav-rail", strings);
  const { shortcutOs } = usePlatform();
  const dir = useDirection();
  // Controlled when the app passes both: its chevron asks, the app answers with `expanded`.
  const [own = false, setOwn] = useControllable(expanded, onExpandedChange);
  // Inside an AppShell the shell owns the width: the rail draws it, and the rail's own chevron sets it.
  const shell = useAppShell();
  const open = shell ? shell.navExpanded : own;
  const setOpen = (next: boolean) => {
    if (!shell) return setOwn(next);
    shell.setNavExpanded(next);
    onExpandedChange?.(next);
  };
  const [current = "", setCurrent] = useControllable(active, onActiveChange);
  const [depth = "sections", setDepth] = useControllable(level, onLevelChange);
  const [picked = "", setPicked] = useControllable(section, onSectionChange);
  // Which way the rail last moved between its levels, so the list that arrives slides in from that side. Null until it moves.
  const [moved, setMoved] = useState<"in" | "out" | null>(null);
  // The section last open in each destination, so opening it again goes back there.
  const remembered = useRef<Record<string, string>>({});
  const refocus = useRef(false);
  const rootRef = useRef<HTMLElement>(null);
  const keys = useRovingKeys<HTMLElement>({ items: '[data-slot="nav-rail-row"]', orientation: "vertical", loop: false });
  const lockup = useInteraction();
  const drills = variant === "drill-in";
  const here = destinations.find((d) => d.key === current);
  const inside = drills && depth === "sections" && !!here?.sections?.length;
  const sections = inside ? here!.sections! : [];
  // "none": a page that belongs to no section (a destination's settings) lights no section row.
  const sectionKey = picked === "none" ? undefined : sections.some((x) => x.key === picked) ? picked : sections[0]?.key;
  // Where the lockup goes: `home`, else the first destination. Its name is that destination's label, else the key itself.
  const homeKey = home || destinations[0]?.key || "";
  const homeLabel = destinations.find((d) => d.key === homeKey)?.label ?? homeKey;
  // No shortcut, no keycap: an empty `searchKeys` would parse as the plus key.
  const searchTitle = searchKeys ? s("searchHint", { keys: formatShortcut(searchKeys, shortcutOs) }) : s("search");
  // With `onActiveChange`, a destination's link is the app's to route.
  const routed = !!onActiveChange;

  /** Each part's classes with the product's over them. */
  const c = navRail({ expanded: open, bareLogo });
  const p = Object.fromEntries((Object.keys(c) as NavRailSlot[]).map((slot) => [slot, cn(c[slot], classNames?.[slot])])) as Classes;

  // The pressed row is replaced by the next level's, so focus follows to the row that is now current.
  useEffect(() => {
    if (!refocus.current) return;
    refocus.current = false;
    keys.ref.current?.querySelector<HTMLElement>('[aria-current="page"]')?.focus();
  }, [inside, current]);

  const holdFocus = () => {
    refocus.current = !!rootRef.current?.contains(document.activeElement);
  };
  const go = (key: string) => {
    const d = destinations.find((x) => x.key === key);
    setCurrent(key);
    if (!drills || !d?.sections?.length) return;
    holdFocus();
    setMoved("in");
    setDepth("sections");
    setPicked(remembered.current[key] ?? d.sections[0]!.key);
  };
  const back = () => {
    holdFocus();
    setMoved("out");
    setDepth("menu");
  };
  const pick = (key: string) => {
    remembered.current[current] = key;
    setPicked(key);
  };

  const entry = (item: NavRailItem, on: boolean, press: () => void, opens = false) => {
    const badge = item.badge ?? 0;
    return (
      <RailRow
        key={item.key}
        item={item}
        open={open}
        label={badge > 0 ? s("rowUnread", { label: item.label, count: badge }) : item.label}
        text={item.label}
        current={on}
        opens={opens}
        routed={routed}
        unread={item.badgeLabel ?? s("unread")}
        onPress={press}
        p={p}
      />
    );
  };

  const groups = inside ? [{ label: "", items: sections }] : groupsOf(destinations);
  const profileLabel =
    presence === "none"
      ? s("profile", { name: userName })
      : s("profileWithPresence", {
          name: userName,
          presence: presence === "active" ? s("presenceActive") : presence === "away" ? s("presenceAway") : presence === "dnd" ? s("presenceDnd") : s("presenceOffline"),
        });
  const menu = profileMenu.length > 0;
  const profile = (
    <button
      type="button"
      data-slot="nav-rail-profile"
      aria-label={profileLabel}
      aria-haspopup="menu"
      {...(menu ? {} : { "aria-expanded": profileMenuOpen, onClick: () => onProfile?.() })}
      className={p["nav-rail-profile"]}
    >
      <Avatar name={userName} src={avatarSrc} size="md" identity={identity} presence={presence} />
      <span data-slot="nav-rail-profile-text" className={p["nav-rail-profile-text"]}>
        <span data-slot="nav-rail-profile-name" className={cn(p["nav-rail-profile-name"], dir === "rtl" && "text-right")}>{userName}</span>
        {userDetail || email ? (
          <span data-slot="nav-rail-profile-email" className={cn(p["nav-rail-profile-email"], dir === "rtl" && "text-right")}>{userDetail || email}</span>
        ) : null}
      </span>
      <PartIcon name="chevrons-up-down" slot="nav-rail-profile-chevron" p={p} />
    </button>
  );

  return (
    <nav
      ref={(el) => {
        rootRef.current = el;
        if (typeof givenRef === "function") givenRef(el);
        else if (givenRef) (givenRef as { current: HTMLElement | null }).current = el;
      }}
      aria-label={s("main")}
      data-slot="nav-rail"
      {...rest}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (e.key !== "Escape" || !inside) return;
        e.stopPropagation();
        back();
      }}
      className={cn(p["nav-rail"], className)}
    >
      <div data-slot="nav-rail-header" className={p["nav-rail-header"]}>
        {/* Collapsed, a `title` alone has nothing to draw (the wordmark shows only expanded), so no empty button is drawn for it. */}
        {inside || logo || onExpandedChange || (open && title) ? (
          <div data-slot="nav-rail-brand" className={p["nav-rail-brand"]}>
            {inside ? (
              // drill-in: the destination's icon takes the logo's place, and pressing it goes back to the destinations.
              <Named open={open} label={s("backToMainKey")}>
                <button type="button" data-slot="nav-rail-lockup" aria-label={s("backFrom", { label: here!.label })} onClick={() => back()} {...lockup.handlers} className={p["nav-rail-lockup"]}>
                  <span data-slot="nav-rail-logo" className={cn(p["nav-rail-logo"], moved === "in" && "animate-pop")}>
                    <PartIcon name={lockup.hovered || lockup.focused ? "arrow-left" : here!.icon} slot="nav-rail-tile-icon" p={p} />
                  </span>
                  <span key={here!.key} data-slot="nav-rail-wordmark" className={p["nav-rail-wordmark"]}>
                    {here!.label}
                  </span>
                </button>
              </Named>
            ) : (
              <Named open={open} label={workspace ? s("lockupTitle", { title, workspace }) : title || homeLabel}>
              <button
                type="button"
                data-slot="nav-rail-lockup"
                aria-label={
                  homeLabel
                    ? workspace
                      ? s("lockup", { title, workspace, home: homeLabel })
                      : s("lockupNoWorkspace", { title, home: homeLabel })
                    : workspace
                      ? s("lockupNoHome", { title, workspace })
                      : title
                }
                onClick={() => homeKey && go(homeKey)}
                {...lockup.handlers}
                className={p["nav-rail-lockup"]}
              >
                {logo ? (
                  <span data-slot="nav-rail-logo" className={cn(p["nav-rail-logo"], moved === "out" && "animate-pop")}>
                    {typeof logo === "string" ? (
                      <span aria-hidden data-slot="nav-rail-logo-glyph" className={p["nav-rail-logo-glyph"]}>
                        {logo}
                      </span>
                    ) : (
                      logo
                    )}
                  </span>
                ) : null}
                {title ? <span data-slot="nav-rail-wordmark" className={p["nav-rail-wordmark"]}>{title}</span> : null}
              </button>
              </Named>
            )}
            {/* The rail's own expand control: a chevron under the logo (collapsed) and beside the wordmark (expanded). */}
            {onExpandedChange ? (
              <Button size="icon-sm" variant="ghost" aria-label={open ? s("collapseRail") : s("expandRail")} aria-expanded={open} className={open ? "ms-auto" : "self-center"} onClick={() => setOpen(!open)}>
                <Icon name={open !== (dir === "rtl") ? "chevron-left" : "chevron-right"} />
              </Button>
            ) : null}
          </div>
        ) : null}
        {open && inside && (
          <button type="button" data-slot="nav-rail-pill" data-back aria-label={s("backToMain")} onClick={() => back()} className={p["nav-rail-pill"]}>
            <PartIcon name={dir === "rtl" ? "chevron-right" : "chevron-left"} slot="nav-rail-chevron" p={p} />
            <span className="block box-border m-0 min-w-0 wrap-anywhere truncate">{s("mainMenu")}</span>
          </button>
        )}
        {open && !inside && workspace ? (
          <button
            type="button"
            data-slot="nav-rail-pill"
            aria-label={s("workspace", { name: workspace })}
            aria-haspopup="menu"
            aria-expanded={workspaceMenuOpen}
            onClick={() => onWorkspace?.()}
            className={p["nav-rail-pill"]}
          >
            <span className="block box-border m-0 min-w-0 wrap-anywhere truncate">{workspace}</span>
            <PartIcon name="chevron-down" slot="nav-rail-chevron" p={p} />
          </button>
        ) : null}
      </div>

      {showSearch ? (
        <Named open={open} label={searchTitle}>
          <button type="button" data-slot="nav-rail-search" aria-label={s("searchLabel")} aria-haspopup="dialog" onClick={() => onSearch?.()} className={p["nav-rail-search"]}>
            <PartIcon name="search" slot="nav-rail-search-icon" p={p} />
            <span data-slot="nav-rail-search-text" className={cn(p["nav-rail-search-text"], dir === "rtl" && "text-right")}>{s("search")}</span>
            {searchKeys ? <Kbd keys={searchKeys} className={cn("self-center transition-reveal", !open && "opacity-0")} /> : null}
          </button>
        </Named>
      ) : null}

      <nav
        ref={keys.ref}
        key={inside ? `sections-${current}` : "menu"}
        data-slot="nav-rail-list"
        aria-label={inside ? s("sections", { label: here!.label }) : s("mode")}
        onKeyDown={(e) => {
          if (!e.defaultPrevented) keys.onKeyDown(e);
        }}
        className={cn(p["nav-rail-list"], moved === "in" && "animate-af-slide-left", moved === "out" && "animate-af-slide-right")}
      >
        {groups.map((g, i) => (
          <SidebarGroup key={`${g.label}-${i}`} label={g.label} data-slot="nav-rail-group" className={p["nav-rail-group"]}>
            {g.label ? (
              <div aria-hidden data-slot="nav-rail-group-label" className={p["nav-rail-group-label"]}>
                <span data-slot="nav-rail-group-text" className={p["nav-rail-group-text"]}>{g.label}</span>
                <span data-slot="nav-rail-group-rule" className={p["nav-rail-group-rule"]} />
              </div>
            ) : null}
            <SidebarMenu className="gap-0.5">
              {inside
                ? g.items.map((x) => entry(x, x.key === sectionKey, () => pick(x.key)))
                : g.items.map((d) => entry(d, d.key === current, () => go(d.key), drills && !!d.sections?.length))}
            </SidebarMenu>
          </SidebarGroup>
        ))}
      </nav>

      <div data-slot="nav-rail-spacer" className={p["nav-rail-spacer"]} />

      {notice ? <div data-slot="nav-rail-notice" className={p["nav-rail-notice"]}>{notice}</div> : null}

      {utilities.length > 0 ? (
        <>
          <div aria-hidden data-slot="nav-rail-separator" className={p["nav-rail-separator"]} />
          <SidebarMenu className="gap-0.5">
            {utilities.map((u) => {
              const badge = u.badge ?? 0;
              return (
                <RailRow
                  key={u.key}
                  item={u}
                  open={open}
                  label={badge > 0 ? s("rowUnread", { label: u.label, count: badge }) : u.label}
                  text={badge > 0 ? s("utilityCount", { label: u.label, count: badge }) : u.label}
                  countBeside={false}
                  routed={false}
                  unread={u.badgeLabel ?? s("unread")}
                  onPress={() => onAction?.(u)}
                  p={p}
                />
              );
            })}
          </SidebarMenu>
        </>
      ) : null}

      {userName ? (
        menu ? (
          <DropdownMenu>
            <Named open={open} label={userName}>
              <DropdownMenuTrigger asChild>{profile}</DropdownMenuTrigger>
            </Named>
            <DropdownMenuContent side="top" align="start" className="min-w-56">
              <MenuRows items={profileMenu} onSelect={(item) => onProfileMenuSelect?.(item)} />
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <Named open={open} label={userName}>
            {profile}
          </Named>
        )
      ) : null}
    </nav>
  );
}
