import { Children, isValidElement, useEffect, useId, useRef, type ComponentProps, type MouseEvent, type MouseEventHandler, type ReactNode } from "react";
import { cardSpec, defineVariants } from "@antfabric/ui-core";
import { Slot } from "../../primitives/slot";
import { useInteraction } from "../../lib/interaction";
import { cn } from "../../lib/utils";

export type CardLevel = "pane" | "rail" | "inner";
export type CardElevate = "none" | "hairline" | "card" | "raise" | "float";
export type CardTint = "default" | "brand" | "recessed";
export type CardPad = "default" | "none";

const card = defineVariants(cardSpec, { merge: cn });

/** The parts' classes, which no variant changes. */
const { "card-header": HEADER_CLASS, "card-title": TITLE_CLASS, "card-description": DESCRIPTION_CLASS, "card-action": ACTION_CLASS, "card-content": CONTENT_CLASS, "card-footer": FOOTER_CLASS } = card();

/**
 * The stretched press target of an interactive card: under the content (below it in the card's own stacking context, which `isolate` opens), so
 * a link, button or field the product nests stays its own control and the card's text can be selected. It names no part.
 */
const TARGET =
  "flex flex-col box-border min-w-0 absolute inset-0 -z-1 appearance-none border-0 border-solid border-transparent [background:none] m-0 p-0 [font-family:inherit] [font-size:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] [color:inherit] [text-align:inherit] no-underline cursor-pointer rounded-[inherit]";

export interface CardProps extends Omit<ComponentProps<"div">, "onClick" | "children"> {
  /** Whatever the card holds: the card's parts, or any content. The card adds the frame and an 8px gap between direct children; it never styles the content. */
  children?: ReactNode;
  /** The nesting level, named instead of the radius: pane 16 → rail 14 → inner 12. */
  level?: CardLevel;
  /** card on the cream page, hairline on a tinted surface, none for a card inside a panel. */
  elevate?: CardElevate;
  /** brand is a coral-tinted note ("Fabric wrote this"); recessed is a box on white. */
  tint?: CardTint;
  /** The whole card opens something. Hover fills it; the border and the shadow hold still. */
  interactive?: boolean;
  /** Accessible name of the press target when interactive, e.g. "Open Checkout revamp". Left out, the target is named by the card's first heading, else by its text. */
  label?: string;
  /** A card that navigates: the stretched target is an `<a href>`, so ⌘-click and middle-click open it in a new tab. A plain click calls `onClick` (and stays on the page) when there is one. */
  href?: string;
  /** default is the 16 inset; none is for a card that is a scroll container or holds full-bleed rows. */
  pad?: CardPad;
  /** The press, when interactive: a click on the card, Enter or Space on its target. */
  onClick?: MouseEventHandler<HTMLElement>;
  /** Classes over the surface, merged over the card's own. */
  className?: string;
}

/** A press that ended a text selection inside the card selects, and does not open it. */
const selecting = (host: HTMLElement | null) => {
  const sel = typeof window === "undefined" ? null : window.getSelection();
  return !!sel && !sel.isCollapsed && !!host && host.contains(sel.anchorNode);
};

/** A click on the card's own surface opens it; one on a control inside it belongs to that control. */
const onSurface = (e: MouseEvent<HTMLElement>) => !(e.target as HTMLElement).closest?.("button, a, input, textarea, select, [role='button'], [data-af-press]");

/**
 * A surface for one thing: a project, a task, a note from Fabric. Hold the parts (`CardHeader`, `CardContent`, `CardFooter`) or any content;
 * `interactive` makes the whole card one press target.
 *
 *   <Card interactive label="Open Checkout revamp" onClick={open}><CardHeader><CardTitle>Checkout revamp</CardTitle></CardHeader></Card>
 */
export function Card({ children, level = "pane", elevate = "hairline", tint = "default", interactive = false, label = "", href, pad = "default", onClick, className, ref, ...props }: CardProps) {
  const host = useRef<HTMLDivElement>(null);
  const target = useRef<HTMLElement | null>(null);
  const headingId = useId();
  // An interactive card with no `label` is named by its first heading (else its text), so the stretched target is never nameless.
  useEffect(() => {
    const el = target.current;
    if (!interactive || label || !el) return;
    const heading = host.current?.querySelector<HTMLElement>("h1, h2, h3, h4, h5, h6, [role='heading']");
    if (heading) {
      if (!heading.id) heading.id = headingId;
      el.setAttribute("aria-labelledby", heading.id);
      el.removeAttribute("aria-label");
      return;
    }
    el.removeAttribute("aria-labelledby");
    const said = (host.current?.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 120);
    if (said) el.setAttribute("aria-label", said);
  });
  const ui = useInteraction();
  const { onFocus, onBlur, ...pointer } = ui.handlers;
  const classes = card({ level, elevate, tint, pad, interactive });
  const { "card-placeholder": placeholderClass } = classes;
  // The state the `hover:` and `focus-visible:` classes match: a pointer over the card, keyboard focus on its target (or a forced state).
  const force = interactive ? [ui.hovered && "hover", ui.focused && "focus-visible"].filter(Boolean).join(" ") || undefined : undefined;
  return (
    <div
      ref={(el) => {
        host.current = el;
        if (typeof ref === "function") ref(el);
        else if (ref) ref.current = el;
      }}
      data-slot="card"
      data-af-force={force}
      {...props}
      {...(interactive ? pointer : null)}
      className={cn(classes.card, className)}
      onClick={
        interactive
          ? (e) => {
              if (!onSurface(e) || selecting(host.current)) return;
              // A press on the card's text: with `href` it is the link's (⌘-click still opens a tab), otherwise the card's.
              if (href) target.current?.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, button: e.button, metaKey: e.metaKey, ctrlKey: e.ctrlKey, shiftKey: e.shiftKey, altKey: e.altKey }));
              else onClick?.(e);
            }
          : undefined
      }
    >
      {interactive && href ? (
        <a
          ref={(el) => {
            target.current = el;
          }}
          href={href}
          data-af-press
          aria-label={label || undefined}
          onClick={(e) => {
            // ⌘-, ctrl- and middle-click are the browser's; a plain click is the product's when it gave `onClick`.
            if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !onClick) return;
            e.preventDefault();
            onClick(e);
          }}
          onFocus={onFocus}
          onBlur={onBlur}
          className={cn(TARGET, "block")}
        />
      ) : interactive ? (
        <button
          ref={(el) => {
            target.current = el;
          }}
          type="button"
          data-af-press
          aria-label={label || undefined}
          onClick={(e) => onClick?.(e)}
          onFocus={onFocus}
          onBlur={onBlur}
          className={TARGET}
        />
      ) : null}
      {typeof children === "string" || typeof children === "number" ? (
        <span data-slot="card-placeholder" className={placeholderClass}>
          {children}
        </span>
      ) : (
        children
      )}
    </div>
  );
}

export interface CardHeaderProps extends ComponentProps<"div"> {
  /** The title, the description and, at the trailing edge, a `CardAction`. */
  children?: ReactNode;
  /** Classes over the header, merged over its own. */
  className?: string;
}

const isAction = (child: ReactNode) => isValidElement(child) && child.type === CardAction;

/** The top of a card: a title over a description, and a `CardAction` (a Tag, a menu button) at the trailing edge. */
export function CardHeader({ className, children, ...props }: CardHeaderProps) {
  const list = Children.toArray(children);
  const action = list.filter(isAction);
  if (!action.length)
    return (
      <div data-slot="card-header" {...props} className={cn(HEADER_CLASS, className)}>
        {children}
      </div>
    );
  return (
    <div data-slot="card-header" {...props} className={cn(HEADER_CLASS, "flex-row items-start gap-2", className)}>
      <div className="flex flex-col box-border min-w-0 flex-1 gap-0.5">{list.filter((c) => !isAction(c))}</div>
      {action}
    </div>
  );
}

export interface CardTitleProps extends ComponentProps<"h3"> {
  children?: ReactNode;
  /** Draws the title's look on its one child, to pick the heading level that fits the page (`<CardTitle asChild><h2>…</h2></CardTitle>`). */
  asChild?: boolean;
  /** Classes over the title, merged over its own. */
  className?: string;
}

/** The card's name: a title-size semibold heading. It also names an interactive card that has no `label`. */
export function CardTitle({ asChild = false, className, children, ...props }: CardTitleProps) {
  const Comp = asChild ? Slot.Root : "h3";
  return (
    <Comp data-slot="card-title" {...props} className={cn(TITLE_CLASS, className)}>
      {children}
    </Comp>
  );
}

export interface CardDescriptionProps extends ComponentProps<"p"> {
  children?: ReactNode;
  /** Classes over the description, merged over its own. */
  className?: string;
}

/** What the card holds, in a muted caption under its title. */
export function CardDescription({ className, children, ...props }: CardDescriptionProps) {
  return (
    <p data-slot="card-description" {...props} className={cn(DESCRIPTION_CLASS, className)}>
      {children}
    </p>
  );
}

export interface CardActionProps extends ComponentProps<"div"> {
  children?: ReactNode;
  /** Classes over the action, merged over its own. */
  className?: string;
}

/** A control or a tag at the header's trailing edge. */
export function CardAction({ className, children, ...props }: CardActionProps) {
  return (
    <div data-slot="card-action" {...props} className={cn(ACTION_CLASS, className)}>
      {children}
    </div>
  );
}

export interface CardContentProps extends ComponentProps<"div"> {
  children?: ReactNode;
  /** Classes over the content, merged over its own. */
  className?: string;
}

/** The body of a card; its children keep the card's 8px gap. */
export function CardContent({ className, children, ...props }: CardContentProps) {
  return (
    <div data-slot="card-content" {...props} className={cn(CONTENT_CLASS, className)}>
      {children}
    </div>
  );
}

export interface CardFooterProps extends ComponentProps<"div"> {
  children?: ReactNode;
  /** Classes over the footer, merged over its own. */
  className?: string;
}

/** The bottom of a card: a row for its actions or its meta line. */
export function CardFooter({ className, children, ...props }: CardFooterProps) {
  return (
    <div data-slot="card-footer" {...props} className={cn(FOOTER_CLASS, className)}>
      {children}
    </div>
  );
}
