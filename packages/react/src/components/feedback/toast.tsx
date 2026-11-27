import { Children, createContext, isValidElement, useContext, useEffect, useRef, useState, type ComponentProps, type CSSProperties, type MouseEvent, type ReactElement, type ReactNode } from "react";
import { defineVariants, toastSpec, useControllable, useForcedState, useStrings, type InteractionState, type KitStrings } from "@antfabric/ui-core";
import { focusNear } from "../../lib/focus";
import { announce } from "../../lib/announce";
import { Icon } from "../../lib/icon";
import { PartClasses } from "../../lib/part-classes";
import { cn } from "../../lib/utils";

export type ToastVariant = "success" | "danger" | "info";

const toast = defineVariants(toastSpec, { merge: cn });

/** A forced state by the name the variants match (`hover:`, `active:`, `focus-visible:` also match `[data-af-force~=…]`). */
const FORCE: Record<InteractionState, string> = { hover: "hover", pressed: "active", focus: "focus-visible", disabled: "disabled" };

/** The toast a part is in: its classes (the parts read their own slot's), and what pressing the action or the × does to the toast. */
interface ToastContext {
  classes: ReturnType<typeof toast>;
  dismiss: () => void;
  act: () => void;
  dismissLabel: string;
}
const Toast_ = createContext<ToastContext | null>(null);
const useToast = (part: string): ToastContext => {
  const c = useContext(Toast_);
  if (!c) throw new Error(`${part} must be inside a Toast`);
  return c;
};

export interface ToastProps extends ComponentProps<"div"> {
  /** A `ToastTitle` (the message), an optional `ToastDescription`, a `ToastAction` and a `ToastClose`. The words are said through `announce()` when the toast appears or they change. */
  children?: ReactNode;
  /** success: a tick on the brand disc. danger: an exclamation on the danger disc, announced assertively. info: a neutral mark, for state (offline, refreshing). */
  variant?: ToastVariant;
  /** Gone: the pill fades and drops back, inert. Dismiss, the ×, the action and the clock set it; the app unmounts the toast on onDismiss. */
  dismissed?: boolean;
  /** Draws Dismiss (or the × beside an action) when no `ToastClose` is composed. Off for a progress toast. */
  dismissible?: boolean;
  /** How long it stays, in milliseconds, before it dismisses itself. `0` keeps it until it is dismissed. The clock stops while the pointer is on it or focus is inside it. */
  duration?: number;
  /** The toast went: Dismiss, the ×, its duration running out, or its action. The app unmounts it, which frees its slot. */
  onDismiss?: () => void;
  /** Called with `true` when the pointer or focus enters the toast and `false` when both have left, so an app that keeps its own timer can pause it. */
  onPauseChange?: (paused: boolean) => void;
  /** Classes over the root, merged over the toast's own (`max-w-none` lifts the 520px cap). */
  className?: string;
  style?: CSSProperties;
  /** This toast's built-in text (Dismiss) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["toast"]>;
}

/** The words of a node: its strings and numbers, through the elements it holds. */
function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  return isValidElement<{ children?: ReactNode }>(node) ? textOf(node.props.children) : "";
}

const is = (child: ReactNode, part: unknown): child is ReactElement<{ children?: ReactNode }> => isValidElement(child) && child.type === part;

/**
 * A short sentence about something that just happened, on an ink pill that leaves by itself. Compose it from `ToastTitle`, `ToastDescription`,
 * `ToastAction` and `ToastClose`; put it in a `Toaster`. Its words are said through the page's announcer (a danger at once), never a live region.
 * Its clock (`duration`) stops while the pointer is on it or focus is inside it (WCAG 2.2.1).
 *
 *   <Toast duration={5000} onDismiss={…}><ToastTitle>Moved to Done</ToastTitle><ToastAction onClick={undo}>Undo</ToastAction></Toast>
 */
export function Toast({ variant = "success", dismissed = false, dismissible = true, duration = 0, onDismiss, onPauseChange, className, children, strings, style, ...props }: ToastProps) {
  const s = useStrings("toast", strings);
  // The toast leaves by itself once pressed; the app hears about it and unmounts it.
  const [gone, setGone] = useControllable(dismissed);
  const classes = toast({ variant, dismissed: gone });
  const { toast: rootClass, "toast-mark": markClass, "toast-mark-bang": bangClass, "toast-mark-icon": markIconClass, "toast-body": bodyClass } = classes;
  // A dismissal from the keyboard hands focus to the nearest control that stays: the pill goes inert at once, and the app unmounts it.
  const card = useRef<HTMLDivElement>(null);
  const dismiss = () => {
    focusNear(card.current);
    setGone(true);
    onDismiss?.();
  };
  const list = Children.toArray(children);
  const actions = list.filter((c) => is(c, ToastAction));
  const closes = list.filter((c) => is(c, ToastClose));
  const body = list.filter((c) => !is(c, ToastAction) && !is(c, ToastClose));
  const words = list.filter((c) => is(c, ToastTitle) || is(c, ToastDescription)).map((c) => textOf((c as ReactElement<{ children?: ReactNode }>).props.children)).filter(Boolean).join(". ");
  // The pointer or focus on the toast stops its clock (WCAG 2.2.1): a keyboard user can reach Undo before it leaves.
  const [hovered, setHovered] = useState(false);
  const [within, setWithin] = useState(false);
  const paused = hovered || within;
  const left = useRef(duration);
  const since = useRef(0);
  const dismissRef = useRef(dismiss);
  dismissRef.current = dismiss;
  useEffect(() => {
    left.current = duration;
  }, [duration, words]);
  // A new message is a new toast to read: its clock starts again (the reset above runs before this effect sets the timer).
  useEffect(() => {
    if (!duration || gone || paused) return;
    since.current = Date.now();
    const id = setTimeout(() => dismissRef.current(), left.current);
    return () => {
      clearTimeout(id);
      left.current = Math.max(0, left.current - (Date.now() - since.current));
    };
  }, [duration, gone, paused, words]);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    onPauseChange?.(paused);
  }, [paused]); // eslint-disable-line react-hooks/exhaustive-deps
  // A live region that arrives holding its text is not read, so the message goes through the page's announcer.
  useEffect(() => {
    if (!gone && words) announce(words, variant === "danger" ? "assertive" : "polite");
  }, [words, variant]); // eslint-disable-line react-hooks/exhaustive-deps
  const withAction = actions.length > 0;
  const context: ToastContext = {
    classes,
    dismiss,
    // The action puts the toast away too: it is reported as a dismissal, so the app unmounts it and frees its slot.
    act: dismiss,
    dismissLabel: s("dismiss"),
  };
  return (
    <Toast_.Provider value={context}>
      <div
        ref={card}
        data-slot="toast"
        aria-hidden={gone || undefined}
        inert={gone || undefined}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onFocus={() => setWithin(true)}
        onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setWithin(false)}
        {...props}
        className={cn(rootClass, className)}
        style={style}
      >
        <span aria-hidden data-slot="toast-mark" className={markClass}>
          {variant === "danger" ? (
            <span data-slot="toast-mark-bang" className={bangClass}>!</span>
          ) : (
            <PartClasses.Provider value={{ icon: { slot: "toast-mark-icon", className: markIconClass } }}>
              <Icon name={variant === "success" ? "check" : "info"} strokeWidth={3} />
            </PartClasses.Provider>
          )}
        </span>
        <div data-slot="toast-body" className={bodyClass}>
          {body}
        </div>
        {actions}
        {closes}
        {dismissible && closes.length === 0 && <ToastClose>{withAction ? undefined : s("dismiss")}</ToastClose>}
      </div>
    </Toast_.Provider>
  );
}

export interface ToastTitleProps extends ComponentProps<"div"> {
  children?: ReactNode;
  /** Classes over the title, merged over its own. */
  className?: string;
}

/** The message: past tense for a confirmation, imperative for a fixable refusal, "what failed and whether to retry" for a failure. Two lines at most. */
export function ToastTitle({ className, children, ...props }: ToastTitleProps) {
  const { classes: { "toast-title": titleClass } } = useToast("ToastTitle");
  return (
    <div data-slot="toast-title" {...props} className={cn(titleClass, "line-clamp-2", className)}>
      {children}
    </div>
  );
}

export interface ToastDescriptionProps extends ComponentProps<"div"> {
  children?: ReactNode;
  /** Classes over the description, merged over its own. */
  className?: string;
}

/** A second line under the message, quieter: what to do next. Two lines at most. */
export function ToastDescription({ className, children, ...props }: ToastDescriptionProps) {
  const { classes: { "toast-description": descriptionClass } } = useToast("ToastDescription");
  return (
    <div data-slot="toast-description" {...props} className={cn(descriptionClass, "line-clamp-2", className)}>
      {children}
    </div>
  );
}

export interface ToastActionProps extends ComponentProps<"button"> {
  /** One verb, usually Undo. */
  children?: ReactNode;
  /** Classes over the button, merged over its own. */
  className?: string;
  /** The press: a click, Enter or Space. The toast goes too, so onDismiss follows it. */
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
}

/** The toast's one action, a word on a chip of its ink. Pressing it puts the toast away (the app unmounts it on onDismiss). */
export function ToastAction({ className, children, onClick, ...props }: ToastActionProps) {
  const { classes: { "toast-action": actionClass }, act } = useToast("ToastAction");
  // A forced state (`ForceState`) reaches the first control below it: this one writes it on itself when it is that one.
  const forced = useForcedState();
  return (
    <button
      data-slot="toast-action"
      type="button"
      data-af-press
      data-af-force={forced ? FORCE[forced] : undefined}
      {...props}
      className={cn(actionClass, className)}
      onClick={(e) => {
        onClick?.(e);
        act();
      }}
    >
      {children}
    </button>
  );
}

export interface ToastCloseProps extends ComponentProps<"button"> {
  /** Words for the chip (Dismiss). Left out, the × beside an action, named "Dismiss". */
  children?: ReactNode;
  /** Classes over the button, merged over its own. */
  className?: string;
  /** The press: a click, Enter or Space. */
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
}

/** Dismisses the toast: the × beside an action, or, with words, the chip that says Dismiss (a toast with no action). */
export function ToastClose({ className, children, onClick, ...props }: ToastCloseProps) {
  const { classes: { "toast-action": actionClass, "toast-close": closeClass, "toast-close-icon": closeIconClass }, dismiss, dismissLabel } = useToast("ToastClose");
  const chip = children !== undefined && children !== null;
  const forced = useForcedState();
  return (
    <button
      data-slot={chip ? "toast-action" : "toast-close"}
      type="button"
      data-af-press
      data-af-force={forced ? FORCE[forced] : undefined}
      aria-label={chip ? undefined : dismissLabel}
      title={chip ? undefined : dismissLabel}
      {...props}
      className={cn(chip ? actionClass : closeClass, className)}
      onClick={(e) => {
        onClick?.(e);
        dismiss();
      }}
    >
      {chip ? (
        children
      ) : (
        <PartClasses.Provider value={{ icon: { slot: "toast-close-icon", className: closeIconClass } }}>
          <Icon name="x" />
        </PartClasses.Provider>
      )}
    </button>
  );
}
