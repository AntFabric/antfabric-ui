import { Children, createContext, isValidElement, useContext, useEffect, useRef, type ComponentProps, type CSSProperties, type MouseEventHandler, type ReactNode } from "react";
import { breadcrumbSpec, defineVariants, useControllable, useStrings, type KitStrings } from "@antfabric/ui-core";
import { Slot } from "../../primitives/slot";
import { PartClasses } from "../../lib/part-classes";
import { setRef } from "../../lib/root-props";
import { cn } from "../../lib/utils";

const breadcrumb = defineVariants(breadcrumbSpec, { merge: cn });
const {
  breadcrumb: barClass,
  "breadcrumb-list": listClass,
  "breadcrumb-item": itemClass,
  "breadcrumb-separator": separatorClass,
  "breadcrumb-link": linkClass,
  "breadcrumb-step": stepClass,
  "breadcrumb-page": pageClass,
  "breadcrumb-label": labelClass,
  "breadcrumb-icon": iconClass,
  "breadcrumb-ellipsis": ellipsisClass,
} = breadcrumb();

/** The label's line (1.2 drew `lineHeight: 1.2`), and a separator's (its own size, as a mark between words). Neither names a part. */
const LABEL = "leading-[1.2]";
const MARK = "leading-[1]";

/** Which crumbs a folded trail hides: `hide` is drawn only while the trail is expanded, `show` only while it is folded (the stand-in …). */
export type BreadcrumbFold = "hide" | "show";

/** What the parts read from the root: whether the trail is folded, and how to unfold it. */
const BreadcrumbContext = createContext<{ folded: boolean; unfold: () => void; strings?: Partial<KitStrings["breadcrumb"]> }>({ folded: false, unfold: () => {} });

export interface BreadcrumbProps extends ComponentProps<"nav"> {
  /** The `BreadcrumbList`, and anything the bar carries beside it. */
  children?: ReactNode;
  /** Every crumb is shown. Off, the crumbs a `fold="hide"` item marks are hidden and the `fold="show"` ones (the …) are drawn; pressing the … unfolds the trail. Left out, the trail holds its own (open). */
  expanded?: boolean;
  /** The trail was unfolded (true) by the …. */
  onExpandedChange?: (expanded: boolean) => void;
  /** The navigation landmark's name. Default: the "Breadcrumb" string. */
  "aria-label"?: string;
  /** Classes over the bar, merged over its own (`h-auto border-0 bg-transparent px-0` for a trail inside a card). */
  className?: string;
  style?: CSSProperties;
  /** This trail's built-in text (the landmark's name, the fold's label) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["breadcrumb"]>;
}

/**
 * The trail of where you are, with the way back up: one 44px line across the top of the content. Compose it from its parts:
 *
 *   <Breadcrumb>
 *     <BreadcrumbList>
 *       <BreadcrumbItem><BreadcrumbLink asChild><Link to="/projects">Projects</Link></BreadcrumbLink></BreadcrumbItem>
 *       <BreadcrumbSeparator />
 *       <BreadcrumbItem><BreadcrumbPage>#release-train</BreadcrumbPage></BreadcrumbItem>
 *     </BreadcrumbList>
 *   </Breadcrumb>
 */
export function Breadcrumb({ expanded, onExpandedChange, className, children, strings, ref, ...props }: BreadcrumbProps) {
  const s = useStrings("breadcrumb", strings);
  const [open = true, setOpen] = useControllable(expanded, onExpandedChange);
  const nav = useRef<HTMLElement | null>(null);
  const revealed = useRef(false);
  // Pressing … removes the focused button: focus goes to the first crumb it revealed, so it is not dropped to the page.
  useEffect(() => {
    if (!open || !revealed.current) return;
    revealed.current = false;
    const at = document.activeElement;
    if (at && at !== document.body && nav.current?.contains(at)) return;
    (nav.current?.querySelector<HTMLElement>('[data-fold="hide"] a, [data-fold="hide"] button') ?? nav.current?.querySelector<HTMLElement>("a, button"))?.focus();
  }, [open]);
  return (
    <BreadcrumbContext.Provider
      value={{
        folded: !open,
        unfold: () => {
          revealed.current = true;
          setOpen(true);
        },
        strings,
      }}
    >
      <nav
        data-slot="breadcrumb"
        aria-label={s("label")}
        className={cn(barClass, className)}
        ref={(el) => {
          nav.current = el;
          setRef(ref, el);
        }}
        {...props}
      >
        {children}
      </nav>
    </BreadcrumbContext.Provider>
  );
}

export interface BreadcrumbListProps extends ComponentProps<"ol"> {
  /** The `BreadcrumbItem`s, with a `BreadcrumbSeparator` between each. */
  children?: ReactNode;
  /** Classes over the list, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/** The ordered list of crumbs, so a screen reader announces the structure. */
export function BreadcrumbList({ className, ...props }: BreadcrumbListProps) {
  return <ol data-slot="breadcrumb-list" className={cn(listClass, className)} {...props} />;
}

export interface BreadcrumbItemProps extends ComponentProps<"li"> {
  /** One crumb: a `BreadcrumbLink`, the `BreadcrumbPage` or a `BreadcrumbEllipsis`. */
  children?: ReactNode;
  /** In a folded trail: `hide` leaves this crumb out, `show` draws it only while folded (the stand-in …). */
  fold?: BreadcrumbFold;
  /** Classes over the item, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/** One entry of the trail. Only the last gives way to the room, so the current page truncates while the root stays whole. */
export function BreadcrumbItem({ fold, className, ...props }: BreadcrumbItemProps) {
  const { folded } = useContext(BreadcrumbContext);
  if ((fold === "hide" && folded) || (fold === "show" && !folded)) return null;
  return <li data-slot="breadcrumb-item" data-fold={fold === "hide" ? "hide" : undefined} className={cn(itemClass, className)} {...props} />;
}

export interface BreadcrumbSeparatorProps extends ComponentProps<"li"> {
  /** What sits between the crumbs. Left out, a backslash (the owner's call, ADR-0197). */
  children?: ReactNode;
  /** Goes with the crumb it leads to: `hide` leaves it out of a folded trail, `show` draws it only there. */
  fold?: BreadcrumbFold;
  /** Classes over the separator, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/** The mark between two crumbs, hidden from assistive technology: a spoken "backslash" between every crumb is noise. */
export function BreadcrumbSeparator({ children, fold, className, ...props }: BreadcrumbSeparatorProps) {
  const { folded } = useContext(BreadcrumbContext);
  if ((fold === "hide" && folded) || (fold === "show" && !folded)) return null;
  return (
    <li role="presentation" aria-hidden data-slot="breadcrumb-separator" className={cn(separatorClass, MARK, className)} {...props}>
      {children ?? "\\"}
    </li>
  );
}

/** The words of a crumb's children, for the tooltip a truncated page carries. */
function textOf(children: ReactNode): string {
  let text = "";
  const walk = (nodes: ReactNode) =>
    Children.forEach(nodes, (child) => {
      if (typeof child === "string" || typeof child === "number") text += (text ? " " : "") + child;
      else if (isValidElement(child)) walk((child.props as { children?: ReactNode }).children);
    });
  walk(children);
  return text;
}

/** A crumb's children: an `<Icon>` before the words, which are drawn on one line in their own span. */
function Face({ children }: { children?: ReactNode }) {
  return (
    <PartClasses.Provider value={{ icon: { slot: "breadcrumb-icon", className: iconClass } }}>
      {Children.map(children, (child) => (typeof child === "string" || typeof child === "number" ? <span data-slot="breadcrumb-label" className={cn(labelClass, LABEL)}>{child}</span> : child))}
    </PartClasses.Provider>
  );
}

export interface BreadcrumbLinkProps extends ComponentProps<"a"> {
  /** The crumb's words, an `<Icon>` before them. */
  children?: ReactNode;
  /** Where the crumb goes. Left out (and not `asChild`), the crumb is a step with no page of its own: plain text, not a Tab stop. */
  href?: string;
  /** Draws the link's look on its one child (the router's `Link`), so ⌘-click and middle-click open a new tab. */
  asChild?: boolean;
  /** Classes over the link, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/**
 * A crumb that goes somewhere: a real link (`href`, or `asChild` over the router's `Link`). With neither it is a step: text a person reads but
 * cannot follow, because a crumb that looks clickable and goes nowhere is worse than one that never did.
 */
export function BreadcrumbLink({ href, asChild = false, className, children, ...props }: BreadcrumbLinkProps) {
  if (asChild)
    return (
      <Slot.Root data-slot="breadcrumb-link" data-af-press className={cn(linkClass, className)} {...props}>
        {children}
      </Slot.Root>
    );
  if (href === undefined)
    return (
      <span data-slot="breadcrumb-step" className={cn(stepClass, className)} {...(props as ComponentProps<"span">)}>
        <Face>{children}</Face>
      </span>
    );
  return (
    <a data-slot="breadcrumb-link" data-af-press href={href} className={cn(linkClass, className)} {...props}>
      <Face>{children}</Face>
    </a>
  );
}

export interface BreadcrumbPageProps extends ComponentProps<"span"> {
  /** Where you are: the words, an `<Icon>` before them. The only crumb that truncates. */
  children?: ReactNode;
  /** Classes over the page, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/** Where you are: `aria-current="page"`, ink, never a link. Its full name is the tooltip when the line truncates it. */
export function BreadcrumbPage({ className, children, ...props }: BreadcrumbPageProps) {
  const title = textOf(children);
  return (
    <span aria-current="page" data-slot="breadcrumb-page" title={title || undefined} className={cn(pageClass, className)} {...props}>
      <PartClasses.Provider value={{ icon: { slot: "breadcrumb-icon", className: iconClass } }}>
        {Children.map(children, (child) => (typeof child === "string" || typeof child === "number" ? <span className={cn("block min-w-0 truncate", LABEL)}>{child}</span> : child))}
      </PartClasses.Provider>
    </span>
  );
}

export interface BreadcrumbEllipsisProps extends Omit<ComponentProps<"button">, "children"> {
  /** Called before the trail unfolds. */
  onClick?: MouseEventHandler<HTMLButtonElement>;
  /** Classes over the button, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/** The … that stands in for the folded crumbs: a button named "Show the rest of the path" (aria-expanded false) that unfolds the trail in place. */
export function BreadcrumbEllipsis({ className, onClick, ...props }: BreadcrumbEllipsisProps) {
  const { unfold, strings } = useContext(BreadcrumbContext);
  const s = useStrings("breadcrumb", strings);
  return (
    <button
      type="button"
      data-slot="breadcrumb-ellipsis"
      data-af-press
      aria-label={s("showRest")}
      title={s("showRest")}
      aria-expanded={false}
      className={cn(ellipsisClass, className)}
      onClick={(e) => {
        onClick?.(e);
        unfold();
      }}
      {...props}
    >
      <span aria-hidden className="tracking-wide">…</span>
    </button>
  );
}
