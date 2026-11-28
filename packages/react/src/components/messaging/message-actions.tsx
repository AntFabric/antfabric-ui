import { useRef, type ComponentProps, type CSSProperties, type MouseEvent } from "react";
import { buttonBadgeClass, defineVariants, menuItemKey, messageActionsSpec, useControllable, useStrings, type IconActionItem, type KitStrings, type MenuItem } from "@antfabric/ui-core";
import { useInteraction } from "../../lib/interaction";
import { useRovingKeys } from "../../lib/roving";
import { withClassNames } from "../../lib/class-names";
import { setRef } from "../../lib/root-props";
import { cn } from "../../lib/utils";
import { Button } from "../actions/button";
import { Icon } from "../../lib/icon";
import { Badge } from "../display/badge";
import { Kbd } from "../display/kbd";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuItemDescription,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "../overlays/dropdown-menu";

/** The part names a `classNames` entry is keyed by. */
export type MessageActionsSlot = keyof typeof messageActionsSpec.slots;

const actions = defineVariants(messageActionsSpec, { merge: cn });

export interface MessageActionsProps extends ComponentProps<"div"> {
  /** One-press reactions, as emoji, drawn before the rule. Empty draws none (and no rule). */
  quickReactions?: string[];
  /** The smile-plus that opens the emoji picker. Off in an archived channel. */
  addReaction?: boolean;
  /** Off on a reply, and on the thread root inside its own thread panel. Absent, not disabled. */
  replyInThread?: boolean;
  forward?: boolean;
  /** The product's own actions, drawn as square icon buttons after Forward and before ⋯. */
  actions?: IconActionItem[];
  /** Whether the ⋯ menu has anything in it. A menu with no rows is never drawn. With `menuItems` the bar draws the menu itself; without, it only reports the press. */
  more?: boolean;
  /** The rows of the ⋯ menu (Edit, Copy link, Pin, Delete…), drawn as a DropdownMenu hung from the ⋯ button. Left out, the app draws its own from `onMenuOpenChange`. */
  menuItems?: MenuItem[];
  /** The ⋯ menu is open: its button stays pressed, and the row keeps the bar while it is. */
  menuOpen?: boolean;
  /** A quick reaction was pressed. */
  onReact?: (emoji: string) => void;
  /** The add-reaction button was pressed: open the emoji picker at `anchor`, the button. */
  onAddReaction?: (anchor: HTMLElement) => void;
  /** Reply in thread was pressed; `anchor` is its button. */
  onReplyInThread?: (anchor: HTMLElement) => void;
  /** Forward was pressed; `anchor` is its button. */
  onForward?: (anchor: HTMLElement) => void;
  /** A product action was pressed. Called with the whole item, and `anchor`, its button. */
  onAction?: (action: IconActionItem, anchor: HTMLElement) => void;
  /** A row of the ⋯ menu was chosen (`menuItems`): called with the row. The menu closes. */
  onMenuSelect?: (item: MenuItem) => void;
  /** Called with `menuOpen` as the press on ⋯ leaves it, and `anchor`, the ⋯ button, to hang an app's own menu from. */
  onMenuOpenChange?: (menuOpen: boolean, anchor?: HTMLElement) => void;
  /** This bar's built-in text (its name and every button's) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["message-actions"]>;
  /** Classes per part (`message-actions-quick`, `message-actions-emoji`, `message-actions-rule`), merged over each part's own. */
  classNames?: Partial<Record<MessageActionsSlot, string>>;
  /** Classes over the bar, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/**
 * The bar's corner: 10px, which no radius role says (flagged for the owner). It is written inline, so a product's own `rounded-*` class (on the bar or in
 * `classNames`) takes it away and wins, as a class beats the kit's.
 */
const CORNER: CSSProperties = { borderRadius: 10 /* structural: no radius role is 10px */ };
const ROUNDED = /(?:^|\s)(?:[\w-]+:)*rounded(?:-|\s|$)/;

function QuickReaction({ emoji, onPress, strings, classes }: Pick<MessageActionsProps, "strings"> & { emoji: string; onPress: () => void; classes: Record<MessageActionsSlot, string> }) {
  const s = useStrings("message-actions", strings);
  const ui = useInteraction();
  // The states the classes match (`hover:`, `active:`, `focus-visible:` also match `data-af-force`), as the interaction holds them: forced (the catalogue's) or real.
  const force = ([ui.hovered && "hover", ui.pressed && "active", ui.focused && "focus-visible"] as const).filter(Boolean).join(" ") || undefined;
  return (
    <button
      type="button"
      data-slot="message-actions-quick"
      data-af-press
      data-af-force={force}
      aria-label={s("react", { emoji })}
      title={s("react", { emoji })}
      onClick={() => onPress()}
      {...ui.handlers}
      className={classes["message-actions-quick"]}
    >
      <span aria-hidden data-slot="message-actions-emoji" className={classes["message-actions-emoji"]}>
        {emoji}
      </span>
    </button>
  );
}

/** The rows of a menu from data: a separator, a heading, a row (its icon, words, second line and shortcut), a toggle (`checked`) or a sub-menu. */
function MenuRows({ items, onSelect }: { items: MenuItem[]; onSelect: (item: MenuItem) => void }) {
  return (
    <>
      {items.map((item, i) => {
        const key = menuItemKey(item) || `row-${i}`;
        if (item.type === "separator") return <DropdownMenuSeparator key={key} />;
        if (item.type === "label") return <DropdownMenuLabel key={key}>{item.label}</DropdownMenuLabel>;
        const words = (
          <>
            {item.icon ? <Icon name={item.icon} /> : null}
            {item.label}
            {item.sublabel ? <DropdownMenuItemDescription>{item.sublabel}</DropdownMenuItemDescription> : null}
            {item.shortcut ? (
              <DropdownMenuShortcut>
                <Kbd keys={item.shortcut} variant="bare" />
              </DropdownMenuShortcut>
            ) : item.count !== undefined ? (
              <DropdownMenuShortcut>{item.count}</DropdownMenuShortcut>
            ) : null}
          </>
        );
        if (item.submenu)
          return (
            <DropdownMenuSub key={key}>
              <DropdownMenuSubTrigger disabled={item.disabled}>{words}</DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                <MenuRows items={item.submenu} onSelect={onSelect} />
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          );
        if (item.checked !== undefined)
          return (
            <DropdownMenuCheckboxItem key={key} checked={item.checked} disabled={item.disabled} onSelect={() => onSelect(item)}>
              {words}
            </DropdownMenuCheckboxItem>
          );
        return (
          <DropdownMenuItem key={key} variant={item.tone === "danger" ? "destructive" : "default"} disabled={item.disabled} onSelect={() => onSelect(item)}>
            {words}
          </DropdownMenuItem>
        );
      })}
    </>
  );
}

/**
 * The toolbar that floats over a message on hover or keyboard focus: three quick reactions, add a reaction, reply in thread, forward, the product's
 * own actions and ⋯ for the rest. It floats over the row, so appearing never moves the text. Arrow keys, Home and End move between its buttons.
 */
export function MessageActions({
  quickReactions = [],
  addReaction = false,
  replyInThread = false,
  forward = false,
  actions: items = [],
  more = false,
  menuItems = [],
  menuOpen,
  onReact,
  onAddReaction,
  onReplyInThread,
  onForward,
  onAction,
  onMenuSelect,
  onMenuOpenChange,
  strings,
  classNames,
  className,
  style,
  ref: rootRef,
  ...props
}: MessageActionsProps) {
  const s = useStrings("message-actions", strings);
  // The ⋯ button is the menu's anchor: an app's own menu hangs from it.
  const moreButton = useRef<HTMLButtonElement | null>(null);
  const [open = false, setOpen] = useControllable(menuOpen, (next: boolean) => onMenuOpenChange?.(next, moreButton.current ?? undefined));
  const c = withClassNames(actions(), classNames);
  // Arrows (and Home, End) move between the buttons; left and right follow the tree's direction.
  const keys = useRovingKeys<HTMLDivElement>({ items: "button:not(:disabled)", orientation: "horizontal", roving: true });
  const anchored = (press: (anchor: HTMLElement) => void | undefined) => (e: MouseEvent<HTMLElement>) => press(e.currentTarget);
  const menu = (trigger: boolean) => (
    // A menu button, not a toggle: it says it opens a menu and whether the menu is open (a null `aria-pressed` drops the toggle's attribute); it still
    // draws pressed while the menu is open (`aria-expanded`).
    <Button
      ref={moreButton}
      size="icon"
      variant="ghost"
      className="rounded-control"
      aria-label={s("more")}
      aria-pressed={open || undefined}
      onClick={trigger ? undefined : () => setOpen(!open)}
      aria-haspopup="menu"
      aria-expanded={open}
      {...({ "aria-pressed": null } as object)}
    >
      <Icon name="ellipsis" />
    </Button>
  );
  return (
    <div
      ref={(el: HTMLDivElement | null) => {
        keys.ref.current = el;
        setRef(rootRef, el);
      }}
      role="toolbar"
      aria-label={s("label")}
      data-slot="message-actions"
      {...props}
      onKeyDown={(e) => {
        props.onKeyDown?.(e);
        keys.onKeyDown(e);
      }}
      className={cn(c["message-actions"], className)}
      style={ROUNDED.test(`${className ?? ""} ${classNames?.["message-actions"] ?? ""}`) ? style : { ...CORNER, ...style }}
    >
      {quickReactions.map((emoji) => (
        <QuickReaction key={emoji} emoji={emoji} onPress={() => onReact?.(emoji)} strings={strings} classes={c} />
      ))}
      {quickReactions.length > 0 && <span data-slot="message-actions-rule" className={c["message-actions-rule"]} />}
      {addReaction && (
        <Button size="icon" variant="ghost" className="rounded-control" aria-label={s("addReaction")} onClick={anchored((a) => onAddReaction?.(a))}>
          <Icon name="smile-plus" />
        </Button>
      )}
      {replyInThread && (
        <Button size="icon" variant="ghost" className="rounded-control" aria-label={s("replyInThread")} onClick={anchored((a) => onReplyInThread?.(a))}>
          <Icon name="message-square-reply" />
        </Button>
      )}
      {forward && (
        <Button size="icon" variant="ghost" className="rounded-control" aria-label={s("forward")} onClick={anchored((a) => onForward?.(a))}>
          <Icon name="forward" />
        </Button>
      )}
      {items.map((a) => (
        <Button
          size="icon"
          variant="ghost"
          className="rounded-control"
          aria-label={a.badge ? s("labelWithUnread", { label: a.label, count: a.badge }) : a.label}
          onClick={anchored((anchor) => onAction?.(a, anchor))}
          key={a.key}
          disabled={a.disabled}
        >
          <Icon name={a.icon} />
          <Badge count={a.badge} max={9} className={buttonBadgeClass} />
        </Button>
      ))}
      {more &&
        (menuItems.length > 0 ? (
          <DropdownMenu open={open} onOpenChange={setOpen}>
            <DropdownMenuTrigger asChild>{menu(true)}</DropdownMenuTrigger>
            <DropdownMenuContent align="end" aria-label={s("more")}>
              <MenuRows items={menuItems} onSelect={(item) => onMenuSelect?.(item)} />
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          menu(false)
        ))}
    </div>
  );
}
