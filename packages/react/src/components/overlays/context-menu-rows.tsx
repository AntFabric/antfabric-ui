import { type CSSProperties, type ElementType, type KeyboardEvent, type MouseEvent } from "react";
import { recipes, useDirection, type MenuItem } from "@antfabric/ui-core";
import { usePlatform } from "../../platform";
import { t } from "../../tokens";
import { Icon } from "../../lib/icon";
import { useCoarsePointer, useInteraction } from "../../lib/interaction";
import { partStyle, useRecipe, type PartStyles } from "../../lib/recipe";
import { box, css, enter, pressable, rtl, text, truncate } from "../../lib/style";
import { useOverlayFocus } from "../../lib/focus";
import { isComposing } from "../../lib/keys";
import { rootProps, type RootProps } from "../../lib/root-props";
import { useRovingKeys } from "../../lib/roving";
import { Kbd, ariaShortcut } from "../display/kbd";

/**
 * What ContextMenu's rows draw beyond core's shape (`MenuItem`, shared with AppMenuBar and TrayMenu): a row that navigates, and a choice among
 * several. `submenu` is read by AppMenuBar and TrayMenu; these rows open none.
 */
export interface MenuRowItem extends MenuItem {
  /** The row navigates: it is an `<a href role="menuitem">`, so middle-click and ⌘-click open a new tab. A plain click calls `onSelect`. */
  href?: string;
  /** A one-of-many row (with `checked`): role `menuitemradio` instead of `menuitemcheckbox`. */
  radio?: boolean;
}

export interface MenuRowsProps extends RootProps<HTMLDivElement> {
  /** The rows' accessible name. */
  label?: string;
  items?: MenuRowItem[];
  /** A row was chosen. For a toggle row the caller flips its `checked`. */
  onSelect?: (item: MenuItem) => void;
  onClose?: () => void;
  /** Focus moves to the first enabled row when the rows mount, and back to what had it when they unmount. */
  autoFocus?: boolean;
  /** Per-part styles over the theme. */
  styles?: PartStyles<"context-menu">;
}

const ROWS = '[role="menuitem"],[role="menuitemcheckbox"],[role="menuitemradio"]';

/** The layout and the motion no token decides; what the tokens decide is the recipe's. */
const panelLook: CSSProperties = { ...box };

const bareLook: CSSProperties = { border: 0, borderRadius: 0 };

const rowLook: CSSProperties = {
  ...pressable,
  flexDirection: "row",
  gap: t.space.sm,
  paddingBlock: t.space.xs,
  paddingInline: t.space.sm,
  textAlign: "left",
  transition: `background ${t.motion.duration.fast}`,
};

const tickBox: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  boxSizing: "border-box",
  flexShrink: 0,
  transition: `background ${t.motion.duration.base}, border-color ${t.motion.duration.base}`,
};

/** "Files, None" · "Mute channel, No badges unless someone @mentions you" */
const spoken = (item: MenuItem) => `${item.label ?? ""}${item.count != null ? `, ${item.count}` : ""}${item.sublabel ? `, ${item.sublabel}` : ""}`;

function MenuRow({ item, checked, coarse, tabbable, styles, onPress }: { item: MenuRowItem; checked: boolean; coarse: boolean; tabbable: boolean; styles?: PartStyles<"context-menu">; onPress: () => void }) {
  const { platform, shortcutOs } = usePlatform();
  const dir = useDirection();
  const ui = useInteraction({ disabled: item.disabled });
  const toggle = typeof item.checked === "boolean";
  const danger = item.tone === "danger";
  const part = danger ? "rowDanger" : "row";
  const r = useRecipe(recipes["context-menu"], { state: { hover: ui.hovered, focus: ui.focused, pressed: ui.pressed, disabled: ui.disabled, on: checked }, styles });
  const keys = platform === "web" && item.webShortcut != null ? item.webShortcut : item.shortcut;
  const anchor = !!item.href && !item.disabled;
  const Row = (anchor ? "a" : "button") as ElementType;
  return (
    <Row
      type={anchor ? undefined : "button"}
      href={anchor ? item.href : undefined}
      data-af-part={part}
      data-af-press
      role={toggle ? (item.radio ? "menuitemradio" : "menuitemcheckbox") : "menuitem"}
      aria-keyshortcuts={keys ? ariaShortcut(keys, shortcutOs) : undefined}
      aria-checked={toggle ? checked : undefined}
      // Disabled rows stay reachable by the arrows so a screen reader can say why.
      aria-disabled={item.disabled || undefined}
      aria-label={spoken(item)}
      title={item.label}
      tabIndex={tabbable ? 0 : -1}
      onClick={(e: MouseEvent) => {
        if (ui.disabled) return e.preventDefault();
        // ⌘-, ctrl- and middle-click on a link are the browser's; a plain click is the product's.
        if (anchor && (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) return;
        if (anchor) e.preventDefault();
        onPress();
      }}
      // A link takes Enter by itself; Space, which every other row takes, it has to be given (and kept from scrolling the page).
      onKeyDown={
        anchor
          ? (e: KeyboardEvent) => {
              if (e.key !== " " || isComposing(e)) return;
              e.preventDefault();
              onPress();
            }
          : undefined
      }
      {...ui.handlers}
      style={css(rtl(rowLook, dir), partStyle(r, part, { alignItems: item.sublabel ? "flex-start" : "center" }, coarse && { minHeight: t.menu.rowHeightCoarse }, ui.disabled && { cursor: "default" }))}
    >
      {item.icon && <Icon part="rowIcon" name={item.icon} style={partStyle(r, "rowIcon", { marginTop: item.sublabel ? 1 : 0 })} />}
      <span data-af-part="rowText" style={css(box, { flex: 1, minWidth: 0 }, r.rowText)}>
        <span data-af-part="rowLabel" style={css(text, truncate(1), r.rowLabel)}>
          {item.label}
        </span>
        {item.sublabel && (
          <span data-af-part="rowSublabel" style={css(text, truncate(1), r.rowSublabel)}>
            {item.sublabel}
          </span>
        )}
      </span>
      {item.count != null && (
        <span aria-hidden data-af-part="rowCount" style={css(text, { whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" }, r.rowCount)}>
          {item.count}
        </span>
      )}
      {keys && <Kbd keys={keys} variant="bare" style={rtl({ marginLeft: t.space.sm }, dir)} />}
      {toggle && (
        <span aria-hidden data-af-part="rowTick" style={css(tickBox, r.rowTick)}>
          {checked && <Icon part="rowTickIcon" name="check" style={partStyle(r, "rowTickIcon", { strokeWidth: t.size.stroke.tick, ...enter("pop"), transformOrigin: "center" })} />}
        </span>
      )}
    </Row>
  );
}

/**
 * ContextMenu's rows, as 1.2's Menu drew them with `bare`: rows only, on the surface the context menu already is. Arrow keys, Home, End and
 * type-ahead move between rows; Esc closes; focus goes to the first enabled row and back. Kept until ContextMenu converts to parts.
 */
export function MenuRows({ label, items = [], onSelect, onClose, autoFocus = true, styles, ref, ...rest }: MenuRowsProps) {
  // A finger on a touch laptop gets 40px rows.
  const coarse = useCoarsePointer();
  const r = useRecipe(recipes["context-menu"], { styles });
  const isRow = (item: MenuItem) => item.type !== "separator" && item.type !== "label";
  const firstEnabled = items.findIndex((item) => isRow(item) && !item.disabled);

  // The focus contract: focus moves to the first enabled row when the rows mount (from a click as well as from the keyboard), Esc closes
  // them (and stops there, so a dialog under keeps its own), and focus goes back to what had it when they unmount.
  const focus = useOverlayFocus<HTMLDivElement>({
    initial: autoFocus ? (panel) => panel.querySelector<HTMLElement>(`${ROWS.split(",").map((q) => `${q}:not([aria-disabled="true"])`).join(",")}`) : false,
    onEscape: () => onClose?.(),
  });
  // Arrows, Home, End and typeahead are the shared roving keys; a disabled row stays reachable, so a screen reader can say why.
  const roving = useRovingKeys<HTMLDivElement>({ items: ROWS, orientation: "vertical", typeahead: true });
  const keyboard = (e: KeyboardEvent) => {
    if (roving.onKeyDown(e)) return;
    focus.onKeyDown(e);
    if (e.key === "Tab") onClose?.();
  };

  return (
    <div style={css(box, { alignItems: "flex-end", gap: t.space["2xs"], alignSelf: "stretch" })}>
      <div
        ref={(el) => {
          focus.ref.current = el;
          roving.ref.current = el;
          if (typeof ref === "function") ref(el);
          else if (ref) ref.current = el;
        }}
        role="menu"
        data-af-part="rows"
        aria-label={label}
        {...rootProps(rest)}
        onKeyDown={keyboard}
        style={css(panelLook, partStyle(r, "rows", { width: "100%", padding: 0 }, bareLook))}
      >
        {items.map((item, i) => {
          if (item.type === "separator") return <div key={i} role="separator" data-af-part="rowsSeparator" style={partStyle(r, "rowsSeparator", { flexShrink: 0, marginBlock: t.space["2xs"] })} />;
          if (item.type === "label")
            return (
              <div
                key={i}
                role="presentation"
                data-af-part="rowsSection"
                style={css(text, { paddingInline: t.space.sm, paddingTop: t.space.xs, paddingBottom: t.space["2xs"] }, r.rowsSection)}
              >
                {item.label}
              </div>
            );
          return <MenuRow key={i} item={item} checked={!!item.checked} coarse={coarse} tabbable={i === firstEnabled} styles={styles} onPress={() => onSelect?.(item)} />;
        })}
      </div>
    </div>
  );
}
