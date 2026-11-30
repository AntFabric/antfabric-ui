/**
 * The composed scenes the docs draw a list row with: `Item` > a pressed element (the row is one button, or a label around a checkbox) >
 * `ItemMedia` (an icon, a tile, a face), `ItemContent` (`ItemTitle`, `ItemDescription`) and `ItemActions` (`ItemDetail`, a Badge, a Kbd, a chevron,
 * a check or a Checkbox), written from the flat props 1.2's ListItem took (`title`, `subtitle`, `leading`, `detail`, `count`, `role`, …), so an
 * example reads as the row it draws. Every composition here is the parts a product writes by hand; nothing in a kit reads these helpers.
 *
 * A row is `asChild` over its one control (`attrs.as`: the catalogue draws a `<button>`, a `<label>` or, on the phone, a Pressable). A row with
 * nested controls would put the link on the title instead (`item.title` with `asChild`), which `ItemTitle`'s docs show.
 */
import type { Scene } from "./types";

export type ItemLeading = "none" | "icon" | "tile" | "avatar";
export type ItemRole = "link" | "menuitem" | "option" | "checkbox" | "button";

/** The flat props 1.2's ListItem took, as the docs' compositions still say them. */
export interface ItemSceneProps {
  title: string;
  subtitle?: string;
  titleLines?: number;
  leading?: ItemLeading;
  icon?: string;
  avatar?: { name: string; identity?: string; src?: string };
  tile?: 32 | 36;
  detail?: string;
  count?: number;
  shortcut?: string;
  chevron?: boolean;
  selected?: boolean;
  unread?: boolean;
  disabled?: boolean;
  destructive?: boolean;
  divider?: boolean;
  role?: ItemRole;
}

/** A scene of one of a component's parts (`item.title`), or of its root drawn bare (`item`). */
const part = (use: string, props?: Record<string, unknown>, children?: Scene[], platforms?: Scene["platforms"]): Scene => ({
  el: "component",
  use,
  ...(props && Object.keys(props).length ? { props } : {}),
  ...(children?.length ? { children } : {}),
  ...(platforms ? { platforms } : {}),
});

const ROLE: Partial<Record<ItemRole, string>> = { menuitem: "menuitem", option: "option" };

/** The children of the row's one control: what leads, the words, and what trails. */
function rowParts(given: ItemSceneProps): Scene[] {
  // 1.2's ListItem had documented samples for the glyph, the face and the tile, which every drawing that did not name one took.
  const p: ItemSceneProps = { ...given, icon: given.icon ?? "hash", avatar: given.avatar ?? { name: "Priya Raman", identity: "indigo" } };
  const leading = p.leading ?? "icon";
  const media: Scene[] = [];
  if (leading === "icon" && p.icon) {
    // A bare glyph on the web and the desktop; every glyph sits in a tile on the phone.
    media.push({ el: "icon", icon: p.icon, platforms: ["web", "desktop"] });
    media.push(part("item.media", { variant: p.tile === 32 ? "tile-sm" : "tile" }, [{ el: "icon", icon: p.icon }], ["mobile"]));
  } else if (leading === "tile") media.push(part("item.media", { variant: p.tile === 32 ? "tile-sm" : "tile" }, p.icon ? [{ el: "icon", icon: p.icon }] : []));
  else if (leading === "avatar" && p.avatar)
    media.push(part("item.media", {}, [part("avatar", { name: p.avatar.name, ...(p.avatar.identity ? { identity: p.avatar.identity } : {}), ...(p.avatar.src ? { src: p.avatar.src } : {}), decorative: true, size: p.subtitle ? "md" : "xs" })]));
  const words = part("item.content", {}, [
    part("item.title", { children: p.title, ...(p.titleLines ? { lines: p.titleLines } : {}) }),
    ...(p.subtitle ? [part("item.description", { children: p.subtitle })] : []),
  ]);
  const actions: Scene[] = [];
  if (p.detail) actions.push(part("item.detail", { children: p.detail }));
  if (p.count && p.count > 0) actions.push(part("badge", { count: p.count }));
  if (p.shortcut) actions.push(part("kbd", { keys: p.shortcut, variant: "bare" }, undefined, ["web", "desktop"]));
  if (p.role === "checkbox") actions.push(part("checkbox", { defaultChecked: !!p.selected }));
  // The chosen option's check. The phone also draws it on any other chosen row but a checkbox's (its list rows had no wash to say so).
  if (p.role === "option" && p.selected) actions.push({ el: "icon", icon: "check", props: { className: "size-icon-default text-primary animate-pop" }, platforms: ["web", "desktop"] });
  if (p.selected && p.role !== "checkbox") actions.push({ el: "icon", icon: "check", style: { color: "$color.background.brand.default", size: "$size.icon.default" }, platforms: ["mobile"] });
  if (p.chevron) {
    // The chevron follows the tile: 16pt beside a 32 tile, 20pt beside a 36 one (the phone's icon roles).
    actions.push({ el: "icon", icon: "chevron-right", platforms: ["web", "desktop"] });
    actions.push({ el: "icon", icon: "chevron-right", style: { size: p.tile === 32 ? "$size.icon.md" : "$size.icon.default" }, platforms: ["mobile"] });
  }
  return [...media, words, ...(actions.length ? [part("item.actions", {}, actions)] : [])];
}

/** The root part's props for a row: what a 1.2 ListItem's flat props become on `Item`, and the one control that holds the parts. */
export function itemProps(p: ItemSceneProps): Record<string, unknown> {
  const role = p.role ?? "link";
  const filled = !!p.selected && (role === "link" || role === "button");
  const attrs: Record<string, string | number | boolean> = { as: role === "checkbox" ? "label" : "button" };
  // 1.2's row was named by its title, subtitle and detail; a drawn row keeps that name so a flow can press it by it.
  if (p.subtitle || p.detail) attrs.label = [p.title, p.subtitle, p.detail].filter(Boolean).join(", ");
  if (ROLE[role]) attrs.role = ROLE[role]!;
  if (p.disabled) attrs["aria-disabled"] = true;
  if (role === "link" && p.selected) attrs["aria-current"] = "page";
  if (role === "option") attrs["aria-selected"] = !!p.selected;
  return {
    asChild: true,
    ...(p.leading === "tile" ? { size: "lg" } : {}),
    ...(filled ? { selected: true } : {}),
    ...(p.unread ? { unread: true } : {}),
    ...(p.destructive ? { destructive: true } : {}),
    ...(p.divider ? { divider: true } : {}),
    children: [{ el: "view", attrs, children: rowParts(p) } satisfies Scene],
  };
}

/** A row as a scene: `Item` composed from its parts. */
export function itemScene(p: ItemSceneProps, extra: Partial<Scene> = {}): Scene {
  const { children, ...props } = itemProps(p) as { children: Scene[] } & Record<string, unknown>;
  // A row in a sheet that passes its own horizontal inset (1.2's `paddingX: 0` around it) takes no inset of its own.
  const { style, ...rest } = extra;
  const flush = style && Number(style.paddingX) === 0 ? { className: "px-0" } : {};
  return { el: "component", use: "item.root", props: { ...props, ...flush }, children, ...rest };
}
