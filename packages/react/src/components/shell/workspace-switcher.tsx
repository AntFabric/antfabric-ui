import { useId, type ComponentProps, type MouseEvent } from "react";
import { defineVariants, useControllable, useDirection, useForcedState, useStrings, workspaceSwitcherSpec, type InteractionState, type KitStrings } from "@antfabric/ui-core";
import { usePlatform } from "../../platform";
import { Icon, type IconName } from "../../lib/icon";
import { PartClasses } from "../../lib/part-classes";
import { useRovingKeys } from "../../lib/roving";
import { cn } from "../../lib/utils";
import { Avatar, type AvatarIdentity } from "../display/avatar";
import { Badge } from "../display/badge";
import { Kbd } from "../display/kbd";

const workspaceSwitcher = defineVariants(workspaceSwitcherSpec, { merge: cn });

/** The parts a product styles through `classNames`, by the `data-slot` each draws. */
export type WorkspaceSwitcherSlot = keyof typeof workspaceSwitcherSpec.slots;
type Classes = Record<WorkspaceSwitcherSlot, string>;

/** A forced state by the name the variants match (`hover:` and `focus-visible:` also match `[data-af-force~=…]`). */
const FORCE: Record<InteractionState, string> = { hover: "hover", pressed: "active", focus: "focus-visible", disabled: "disabled" };

export interface WorkspaceSwitcherWorkspace {
  /** What `current` matches and the list is keyed by. */
  key: string;
  name: string;
  host: string;
  identity?: AvatarIdentity;
  current?: boolean;
  /** Mentions waiting there: a coral count. */
  mentions?: number;
  /** New messages nobody asked you about: the left bar's short mark. */
  activity?: boolean;
  signedIn?: boolean;
  src?: string;
}

export interface WorkspaceSwitcherProps extends Omit<ComponentProps<"div">, "children"> {
  /** Every workspace this device has signed into, in the person's own order. */
  workspaces?: WorkspaceSwitcherWorkspace[];
  /** The key of the workspace this window is in. Empty falls back to each workspace's own `current`. */
  current?: string;
  /** Desktop: labels each tile with its ⌘1–⌘9 while ⌘ (Ctrl) is held. */
  showShortcuts?: boolean;
  /** The add tile's name (desktop) or the add row's (web). Default: the `add` string, or `addMenu` on the web. */
  addLabel?: string;
  /** A workspace was picked: its key. A signed-out workspace fires it too, so the app can start its sign-in; `current` then stays where it is. */
  onCurrentChange?: (current: string) => void;
  onAdd?: () => void;
  /** Classes over the root, merged over its own. */
  className?: string;
  /** Classes per part, by `data-slot`, merged over each part's own. */
  classNames?: Partial<Record<WorkspaceSwitcherSlot, string>>;
  /** Overrides the built-in text for this instance. */
  strings?: Partial<KitStrings["workspace-switcher"]>;
}

interface Shared {
  p: Classes;
  strings?: Partial<KitStrings["workspace-switcher"]>;
}

/** An icon drawn as one of the switcher's parts: the slot names it and the spec's classes size and ink it. */
function Glyph({ name, slot, p }: { name: IconName; slot: WorkspaceSwitcherSlot; p: Classes }) {
  return (
    <PartClasses.Provider value={{ icon: { slot, className: p[slot] } }}>
      <Icon name={name} />
    </PartClasses.Provider>
  );
}

/* ---------- desktop: Slack's tile column at the top of the rail ---------- */

function Tile({ ws, index, on, showShortcut, onPress, p, strings }: Shared & { ws: WorkspaceSwitcherWorkspace; index: number; on: boolean; showShortcut: boolean; onPress: () => void }) {
  const { os } = usePlatform();
  const s = useStrings("workspace-switcher", strings);
  const forced = useForcedState();
  const live = !!ws.signedIn;
  const mentions = live && (ws.mentions ?? 0) > 0 ? ws.mentions! : 0;
  const said = [on ? s("currentWorkspace") : "", mentions ? s("mentions", { count: mentions }) : live && ws.activity ? s("newMessages") : "", live ? "" : s("signedOut")]
    .filter(Boolean)
    .reduce((label, detail) => s("withDetail", { label, detail }), ws.name);
  return (
    <div role="listitem" data-slot="workspace-switcher-item" className={p["workspace-switcher-item"]}>
      {(on || (ws.activity && live)) && <span data-slot="workspace-switcher-indicator" className={cn(on ? "h-5" : "h-2", p["workspace-switcher-indicator"])} />}
      <button
        type="button"
        data-slot="workspace-switcher-tile"
        data-signed-in={live}
        data-af-force={forced ? FORCE[forced] : undefined}
        aria-label={said}
        aria-current={on ? "true" : undefined}
        aria-keyshortcuts={index < 9 ? `${os === "mac" ? "Meta" : "Control"}+${index + 1}` : undefined}
        title={ws.name}
        onClick={() => onPress()}
        className={p["workspace-switcher-tile"]}
      >
        <Avatar name={ws.name} src={ws.src ?? ""} shape="square" size="md" identity={ws.identity ?? "ink"} />
        {mentions ? <Badge count={mentions} max={9} label={s("mentionsBadge")} className="absolute -top-1.25 -right-1.75 border-2 border-solid border-chrome whitespace-nowrap" /> : null}
      </button>
      {showShortcut && index < 9 && <Kbd keys={`Mod+${index + 1}`} className="self-center" />}
    </div>
  );
}

function AddTile({ label, onPress, p }: Shared & { label: string; onPress: () => void }) {
  const forced = useForcedState();
  return (
    <button type="button" data-slot="workspace-switcher-add-tile" data-af-force={forced ? FORCE[forced] : undefined} aria-label={label} title={label} onClick={() => onPress()} className={p["workspace-switcher-add-tile"]}>
      <Glyph name="plus" slot="workspace-switcher-add-icon" p={p} />
    </button>
  );
}

/* ---------- web: one workspace per tab, so a menu of links to each origin ---------- */

/** A plain click is the app's to handle; ⌘-click and middle-click keep the browser's new tab. */
const plainClick = (e: MouseEvent) => e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;

function MenuRow({ ws, on, tab, onPress, p, strings }: Shared & { ws: WorkspaceSwitcherWorkspace; on: boolean; tab: boolean; onPress: () => void }) {
  const s = useStrings("workspace-switcher", strings);
  const dir = useDirection();
  const forced = useForcedState();
  return (
    <a
      href={`https://${ws.host}`}
      data-slot="workspace-switcher-row"
      data-af-force={forced ? FORCE[forced] : undefined}
      role="menuitemradio"
      aria-checked={on}
      // One tab stop for the menu: the current row (else the first); the arrows move between the rest.
      tabIndex={tab ? 0 : -1}
      // A name or host cut short by the row's width can be read in full.
      title={`${ws.name}, ${ws.host}`}
      aria-label={[ws.host, on ? s("current") : "", ws.signedIn ? "" : s("signedOut")].filter(Boolean).reduce((label, detail) => s("withDetail", { label, detail }), ws.name)}
      onClick={(e) => {
        if (!plainClick(e)) return;
        e.preventDefault();
        onPress();
      }}
      // A menu item takes Space as Enter; on a link Space would scroll the page.
      onKeyDown={(e) => {
        if (e.key !== " ") return;
        e.preventDefault();
        onPress();
      }}
      className={cn(p["workspace-switcher-row"], dir === "rtl" && "text-right")}
    >
      <Avatar name={ws.name} src={ws.src ?? ""} shape="square" size="sm" identity={ws.identity ?? "ink"} />
      <span data-slot="workspace-switcher-text" className={p["workspace-switcher-text"]}>
        <span data-slot="workspace-switcher-name" className={p["workspace-switcher-name"]}>{ws.name}</span>
        <span data-slot="workspace-switcher-host" className={p["workspace-switcher-host"]}>{ws.signedIn ? ws.host : s("signedOutHost", { host: ws.host })}</span>
      </span>
      {on ? <Glyph name="check" slot="workspace-switcher-check" p={p} /> : <Glyph name="arrow-up-right" slot="workspace-switcher-arrow" p={p} />}
    </a>
  );
}

function AddRow({ label, tab = false, onPress, p }: Shared & { label: string; tab?: boolean; onPress: () => void }) {
  const dir = useDirection();
  const forced = useForcedState();
  return (
    <button
      type="button"
      data-slot="workspace-switcher-row"
      data-af-force={forced ? FORCE[forced] : undefined}
      role="menuitem"
      // The menu's tab stop when it has no workspace rows, so it can still be entered.
      tabIndex={tab ? 0 : -1}
      aria-label={label}
      onClick={() => onPress()}
      className={cn(p["workspace-switcher-row"], dir === "rtl" && "text-right")}
    >
      <span data-slot="workspace-switcher-plus-tile" className={p["workspace-switcher-plus-tile"]}>
        <Glyph name="plus" slot="workspace-switcher-plus-icon" p={p} />
      </span>
      <span data-slot="workspace-switcher-name" className={p["workspace-switcher-name"]}>{label}</span>
    </button>
  );
}

export function WorkspaceSwitcher({ workspaces = [], current, showShortcuts = false, addLabel = "", onCurrentChange, onAdd, className, classNames, strings, ...rest }: WorkspaceSwitcherProps) {
  const s = useStrings("workspace-switcher", strings);
  const { platform } = usePlatform();
  const titleId = useId();
  const keys = useRovingKeys<HTMLDivElement>({ items: '[role="menuitem"], [role="menuitemradio"]', orientation: "vertical", typeahead: true });
  const c = workspaceSwitcher({});
  /** Each part's classes with the product's over them. */
  const p = Object.fromEntries((Object.keys(c) as WorkspaceSwitcherSlot[]).map((slot) => [slot, cn(c[slot], classNames?.[slot])])) as Classes;
  // Controlled when the app passes both: it confirms the switch first, then moves `current` itself.
  const [active = "", setCurrent] = useControllable(current, onCurrentChange);
  const isCurrent = (ws: WorkspaceSwitcherWorkspace) => (active ? ws.key === active : !!ws.current);
  const pick = (ws: WorkspaceSwitcherWorkspace) => {
    // A signed-out workspace starts sign-in instead: the app hears of it, and nothing changes here.
    if (ws.signedIn) setCurrent(ws.key);
    else onCurrentChange?.(ws.key);
  };
  const rootClass = cn(p["workspace-switcher"], className);
  if (platform === "web") {
    const tabAt = Math.max(0, workspaces.findIndex(isCurrent));
    return (
      <div data-slot="workspace-switcher" {...rest} className={rootClass}>
        <div data-slot="workspace-switcher-menu" className={p["workspace-switcher-menu"]}>
          {/* The heading names the menu and is not one of its items. */}
          <span id={titleId} data-slot="workspace-switcher-title" className={p["workspace-switcher-title"]}>{s("workspaces")}</span>
          <div ref={keys.ref} role="menu" aria-labelledby={titleId} data-slot="workspace-switcher-list" onKeyDown={(e) => void keys.onKeyDown(e)} className={p["workspace-switcher-list"]}>
            {workspaces.map((ws, i) => (
              <MenuRow key={ws.key} ws={ws} on={isCurrent(ws)} tab={i === tabAt} onPress={() => pick(ws)} p={p} strings={strings} />
            ))}
            <div role="separator" data-slot="workspace-switcher-divider" className={p["workspace-switcher-divider"]} />
            <AddRow label={addLabel || s("addMenu")} tab={workspaces.length === 0} onPress={() => onAdd?.()} p={p} />
          </div>
        </div>
      </div>
    );
  }
  return (
    <div data-slot="workspace-switcher" {...rest} className={rootClass}>
      <div role="list" aria-label={s("workspaces")} data-slot="workspace-switcher-column" className={p["workspace-switcher-column"]}>
        {workspaces.map((ws, i) => (
          <Tile key={ws.key} ws={ws} index={i} on={isCurrent(ws)} showShortcut={showShortcuts} onPress={() => pick(ws)} p={p} strings={strings} />
        ))}
        <div role="listitem" data-slot="workspace-switcher-add" className={p["workspace-switcher-add"]}>
          <AddTile label={addLabel || s("add")} onPress={() => onAdd?.()} p={p} />
        </div>
      </div>
    </div>
  );
}
