import { Children, createContext, useContext, useId, type ComponentProps, type CSSProperties, type ReactNode } from "react";
import { defineVariants, navigationMenuIndicator as indicatorClasses, navigationMenuSpec, useControllable } from "@antfabric/ui-core";
import { NavigationMenu as NavigationMenuPrimitive } from "../../primitives/navigation-menu";
import { Icon } from "../../lib/icon";
import { cn } from "../../lib/utils";

const navigationMenu = defineVariants(navigationMenuSpec, { merge: cn });
const {
  "navigation-menu": rootClass,
  "navigation-menu-list": listClass,
  "navigation-menu-item": itemClass,
  "navigation-menu-trigger": triggerClass,
  "navigation-menu-trigger-icon": triggerIconClass,
  "navigation-menu-link": linkClass,
  "navigation-menu-link-title": linkTitleClass,
  "navigation-menu-link-description": linkDescriptionClass,
  "navigation-menu-viewport-frame": frameClass,
  "navigation-menu-viewport": viewportClass,
} = navigationMenu();

/** What the parts read from the root: whether the panels share a viewport, and which entry is open. */
const MenuContext = createContext<{ viewport: boolean; value: string | undefined }>({ viewport: true, value: undefined });
/** What a trigger and its panel read from their item: its value. */
const ItemContext = createContext<string | undefined>(undefined);

export interface NavigationMenuProps extends Omit<ComponentProps<typeof NavigationMenuPrimitive.Root>, "onValueChange" | "value" | "defaultValue"> {
  /** The `NavigationMenuList`, and its `NavigationMenuIndicator` if it has one. */
  children?: ReactNode;
  /** The open entry's `value`. Empty, none is open. Left out, the menu holds its own (start it with `defaultValue`). */
  value?: string;
  /** The starting open entry of a menu that holds its own. */
  defaultValue?: string;
  /** Called with the `value` of the entry opened, or "" when the panel closes. */
  onValueChange?: (value: string) => void;
  /** The panels open in one shared viewport that sizes itself to the open one and slides between them. Off, each opens as its own card under its trigger. */
  viewport?: boolean;
  /** How long a pointer rests on a trigger before its panel opens, in ms. */
  delayDuration?: number;
  /** After one panel opened, how long the next opens at once, in ms. */
  skipDelayDuration?: number;
  /** ← → move between the entries of a horizontal row, ↑ ↓ those of a vertical one. */
  orientation?: "horizontal" | "vertical";
  /** Classes over the root, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/**
 * The top-level navigation: a row of links and of triggers that each open a panel of links. Compose it from its parts:
 *
 *   <NavigationMenu>
 *     <NavigationMenuList>
 *       <NavigationMenuItem>
 *         <NavigationMenuTrigger>Projects</NavigationMenuTrigger>
 *         <NavigationMenuContent>
 *           <NavigationMenuLink href="/projects/board">Board</NavigationMenuLink>
 *         </NavigationMenuContent>
 *       </NavigationMenuItem>
 *       <NavigationMenuItem><NavigationMenuLink href="/inbox">Inbox</NavigationMenuLink></NavigationMenuItem>
 *     </NavigationMenuList>
 *   </NavigationMenu>
 */
export function NavigationMenu({ value, defaultValue, onValueChange, viewport = true, className, children, ...props }: NavigationMenuProps) {
  const [chosen = defaultValue ?? "", setChosen] = useControllable(value, onValueChange);
  return (
    <MenuContext.Provider value={{ viewport, value: chosen }}>
      <NavigationMenuPrimitive.Root data-slot="navigation-menu" value={chosen} onValueChange={(next) => setChosen(next)} className={cn(rootClass, className)} {...props}>
        {children}
        {viewport && <NavigationMenuViewport />}
      </NavigationMenuPrimitive.Root>
    </MenuContext.Provider>
  );
}

export interface NavigationMenuListProps extends ComponentProps<typeof NavigationMenuPrimitive.List> {
  /** The `NavigationMenuItem`s. */
  children?: ReactNode;
  /** Classes over the row, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/** The row of entries: one Tab stop, the arrow keys move between its entries and Home and End go to its ends. */
export function NavigationMenuList({ className, ...props }: NavigationMenuListProps) {
  return <NavigationMenuPrimitive.List data-slot="navigation-menu-list" className={cn(listClass, className)} {...props} />;
}

export interface NavigationMenuItemProps extends ComponentProps<typeof NavigationMenuPrimitive.Item> {
  /** A `NavigationMenuLink`, or a `NavigationMenuTrigger` with its `NavigationMenuContent`. */
  children?: ReactNode;
  /** This entry's key, what the menu's `value` is while its panel is open. Left out, the menu names it. */
  value?: string;
  /** Classes over the entry, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/** One entry of the row. */
export function NavigationMenuItem({ value, className, ...props }: NavigationMenuItemProps) {
  const made = useId();
  const key = value ?? made;
  return (
    <ItemContext.Provider value={key}>
      <NavigationMenuPrimitive.Item data-slot="navigation-menu-item" value={key} className={cn(itemClass, className)} {...props} />
    </ItemContext.Provider>
  );
}

export interface NavigationMenuTriggerProps extends ComponentProps<typeof NavigationMenuPrimitive.Trigger> {
  /** The entry's words. The kit draws the chevron after them. */
  children?: ReactNode;
  /** Dimmed and not openable. */
  disabled?: boolean;
  /** Classes over the trigger, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/** The entry that opens a panel (aria-expanded): a press, Enter or Space toggles it, ↓ opens it and moves into it. */
export function NavigationMenuTrigger({ className, children, ...props }: NavigationMenuTriggerProps) {
  const { value } = useContext(MenuContext);
  const item = useContext(ItemContext);
  const state = value !== undefined && value === item ? "open" : "closed";
  return (
    <NavigationMenuPrimitive.Trigger data-slot="navigation-menu-trigger" data-af-press className={cn(triggerClass, className)} {...props}>
      {children}
      <span aria-hidden data-slot="navigation-menu-trigger-icon" data-state={state} className={triggerIconClass}>
        <Icon name="chevron-down" size="100%" />
      </span>
    </NavigationMenuPrimitive.Trigger>
  );
}

export interface NavigationMenuContentProps extends ComponentProps<typeof NavigationMenuPrimitive.Content> {
  /** The panel's `NavigationMenuLink`s. */
  children?: ReactNode;
  /** Keeps the panel drawn (hidden) while it is closed. */
  forceMount?: true;
  /** Classes over the panel, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/** A panel of links. In the viewport it is the card's content; without one it is its own card under its trigger. */
export function NavigationMenuContent({ className, ...props }: NavigationMenuContentProps) {
  const { viewport } = useContext(MenuContext);
  const { "navigation-menu-content": contentClass } = navigationMenu({ viewport });
  return <NavigationMenuPrimitive.Content data-slot="navigation-menu-content" className={cn(contentClass, className)} {...props} />;
}

export interface NavigationMenuLinkProps extends ComponentProps<typeof NavigationMenuPrimitive.Link> {
  /** The link's title, and under it its description (a second string). */
  children?: ReactNode;
  /** Where it goes. */
  href?: string;
  /** This is the page you are on (aria-current="page"): drawn on the accent wash. */
  active?: boolean;
  /** Draws the link's look on its one child (the router's `Link`). */
  asChild?: boolean;
  /** Called when the link is chosen, by a press or Enter. */
  onSelect?: (event: Event) => void;
  /** Classes over the link, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/** A link: an entry of the row, or a row of a panel. A first string child is its title, a second its description. */
export function NavigationMenuLink({ className, children, asChild = false, ...props }: NavigationMenuLinkProps) {
  const list = Children.toArray(children);
  const face =
    asChild || !list.some((c) => typeof c === "string")
      ? children
      : list.map((child, i) =>
          typeof child === "string" ? (
            <span key={i} data-slot={i === list.findIndex((c) => typeof c === "string") ? "navigation-menu-link-title" : "navigation-menu-link-description"} className={i === list.findIndex((c) => typeof c === "string") ? linkTitleClass : linkDescriptionClass}>
              {child}
            </span>
          ) : (
            child
          ),
        );
  return (
    <NavigationMenuPrimitive.Link data-slot="navigation-menu-link" data-af-press asChild={asChild} className={cn(linkClass, className)} {...props}>
      {face}
    </NavigationMenuPrimitive.Link>
  );
}

export interface NavigationMenuIndicatorProps extends ComponentProps<typeof NavigationMenuPrimitive.Indicator> {
  /** Classes over the indicator, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/** The arrow between the card and the open trigger; it slides to the trigger that is open. Put it in the list. */
export function NavigationMenuIndicator({ className, ...props }: NavigationMenuIndicatorProps) {
  return (
    <NavigationMenuPrimitive.Indicator data-slot="navigation-menu-indicator" className={cn(indicatorClasses.indicator, className)} {...props}>
      <div data-slot="navigation-menu-indicator-arrow" className={indicatorClasses.arrow} />
    </NavigationMenuPrimitive.Indicator>
  );
}

export interface NavigationMenuViewportProps extends ComponentProps<typeof NavigationMenuPrimitive.Viewport> {
  /** Classes over the viewport, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/** Where the open panel is drawn: a card that takes the size of the panel in it (Radix's viewport variables) and hangs under the row. The root draws one unless `viewport` is off. */
export function NavigationMenuViewport({ className, style, ...props }: NavigationMenuViewportProps) {
  return (
    <div data-slot="navigation-menu-viewport-frame" className={frameClass}>
      <NavigationMenuPrimitive.Viewport
        data-slot="navigation-menu-viewport"
        className={cn(viewportClass, className)}
        style={{ width: "var(--radix-navigation-menu-viewport-width)", height: "var(--radix-navigation-menu-viewport-height)", ...style }}
        {...props}
      />
    </div>
  );
}
