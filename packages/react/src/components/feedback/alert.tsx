import { Children, createContext, isValidElement, useContext, useEffect, useRef, type ComponentProps, type CSSProperties, type ReactElement, type ReactNode } from "react";
import { alertSpec, defineVariants, useControllable, useStrings, type KitStrings } from "@antfabric/ui-core";
import { t } from "../../tokens";
import { focusNear } from "../../lib/focus";
import { announce } from "../../lib/announce";
import { Icon, type IconName } from "../../lib/icon";
import { PartClasses } from "../../lib/part-classes";
import { cn } from "../../lib/utils";
import { Button, type ButtonProps } from "../actions/button";

export type AlertVariant = "neutral" | "brand" | "warning" | "danger";
export type AlertActionVariant = "secondary" | "primary";

const alert = defineVariants(alertSpec, { merge: cn });

/** The glyph an alert draws when it is given none: one per variant, so a warning reads as one without the product picking a glyph. */
const VARIANT_ICON: Record<AlertVariant, IconName> = { neutral: "info", brand: "info", warning: "triangle-alert", danger: "circle-alert" };

/** The rim of a warning or danger alert: its ink at 24%. A `color-mix`, which a class cannot say (the other variants' rims are the spec's). */
const RIM: Partial<Record<AlertVariant, CSSProperties>> = {
  warning: { borderColor: `color-mix(in srgb, ${t.color.text.warning} 24%, transparent)` },
  danger: { borderColor: `color-mix(in srgb, ${t.color.text.danger} 24%, transparent)` },
};

/** The classes of the alert a part is in: its title's and description's ink follow the alert's variant. */
const AlertClasses = createContext(alert());
const { "alert-action": ACTION_CLASS } = alert();

export interface AlertProps extends ComponentProps<"div"> {
  /** An `AlertTitle`, an `AlertDescription` and an `AlertAction`. The words are announced when the alert appears or they change. */
  children?: ReactNode;
  /** neutral: the state you are in. brand: the product's assistant did this, never an outage. warning: something will go wrong if left. danger: it already failed, and is announced at once. */
  variant?: AlertVariant;
  /** The glyph before the words. Left out, the variant's own: `info` for neutral and brand, `triangle-alert` for warning, `circle-alert` for danger; `""` draws none. */
  icon?: IconName;
  /** Tips and announcements can be dismissed; an alert that states a fact cannot. */
  dismissible?: boolean;
  /** Dismissed: the alert fades out and goes inert. The × sets it; the app unmounts the alert on onDismiss. */
  dismissed?: boolean;
  /** The × was pressed. */
  onDismiss?: () => void;
  /** Classes over the root, merged over the alert's own. */
  className?: string;
  style?: CSSProperties;
  /** This alert's built-in text (the × label) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["alert"]>;
}

/** The words of a node: its strings and numbers, through the elements it holds. */
function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  return isValidElement<{ children?: ReactNode }>(node) ? textOf(node.props.children) : "";
}

const is = (child: ReactNode, part: unknown): child is ReactElement<{ children?: ReactNode }> => isValidElement(child) && child.type === part;

/**
 * A notice inside a pane, above the thing it is about, that stays as long as it is true. Compose it from `AlertTitle`, `AlertDescription` and
 * `AlertAction`; the action sits at the trailing edge. Its words are said through the page's announcer (a danger at once, the rest when the page
 * pauses), never a live region: one that arrives holding its text is not read.
 *
 *   <Alert variant="warning" icon="bell-off"><AlertTitle>Notifications are off</AlertTitle><AlertDescription>You won't hear about mentions.</AlertDescription></Alert>
 */
export function Alert({ variant = "neutral", icon: given, dismissible = false, dismissed = false, onDismiss, className, children, strings, style, ...props }: AlertProps) {
  const s = useStrings("alert", strings);
  // The alert fades itself out when dismissed; the app hears about it and unmounts it.
  const [gone, setGone] = useControllable(dismissed);
  const classes = alert({ variant, dismissed: gone });
  const { "alert-icon": iconClass, "alert-body": bodyClass } = classes;
  const icon = given ?? VARIANT_ICON[variant];
  // The × goes with the alert: focus moves to the nearest control that stays (the alert is the ×'s parent).
  const close = useRef<HTMLButtonElement>(null);
  const list = Children.toArray(children);
  const actions = list.filter((c) => is(c, AlertAction));
  const body = list.filter((c) => !is(c, AlertAction));
  const words = list.filter((c) => is(c, AlertTitle) || is(c, AlertDescription)).map((c) => textOf((c as ReactElement<{ children?: ReactNode }>).props.children)).filter(Boolean).join(". ");
  // A failure is announced at once; the others wait for a pause. Through the page's announcer: a live region that arrives holding its text is not read.
  useEffect(() => {
    if (!gone && words) announce(words, variant === "danger" ? "assertive" : "polite");
  }, [variant, words]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <AlertClasses.Provider value={classes}>
      <div data-slot="alert" aria-hidden={gone || undefined} inert={gone || undefined} {...props} className={cn(classes.alert, className)} style={{ ...RIM[variant], ...style }}>
        {icon && (
          <PartClasses.Provider value={{ icon: { slot: "alert-icon", className: iconClass } }}>
            <Icon name={icon} />
          </PartClasses.Provider>
        )}
        <div data-slot="alert-body" className={bodyClass}>
          {body}
        </div>
        {actions}
        {dismissible && (
          <Button
            size="icon-sm"
            variant="ghost"
            aria-label={s("dismiss")}
            onClick={() => {
            focusNear(close.current?.parentElement);
            setGone(true);
            onDismiss?.();
          }}
            ref={close}
            style={{ marginInlineEnd: -4 }}
          >
            <Icon name="x" />
          </Button>
        )}
      </div>
    </AlertClasses.Provider>
  );
}

export interface AlertTitleProps extends ComponentProps<"div"> {
  children?: ReactNode;
  /** Classes over the title, merged over its own. */
  className?: string;
}

/** The bold first line, in the ink of the alert's variant. */
export function AlertTitle({ className, children, ...props }: AlertTitleProps) {
  const { "alert-title": titleClass } = useContext(AlertClasses);
  return (
    <div data-slot="alert-title" {...props} className={cn(titleClass, className)}>
      {children}
    </div>
  );
}

export interface AlertDescriptionProps extends ComponentProps<"div"> {
  children?: ReactNode;
  /** Classes over the description, merged over its own. */
  className?: string;
}

/** The words: what is true, and what to do about it. It wraps; it is never truncated, because the point is to be read. */
export function AlertDescription({ className, children, ...props }: AlertDescriptionProps) {
  const { "alert-description": descriptionClass } = useContext(AlertClasses);
  return (
    <div data-slot="alert-description" {...props} className={cn(descriptionClass, className)}>
      {children}
    </div>
  );
}

export interface AlertActionProps extends Omit<ButtonProps, "size" | "variant"> {
  /** primary only when the alert holds the view's one primary action (Join channel). */
  variant?: AlertActionVariant;
  /** The action. At most one: a second belongs on the screen this one opens. */
  children?: ReactNode;
  /** Classes over the button, merged over its own. */
  className?: string;
  /** The press: a click, Enter or Space. */
  onClick?: ButtonProps["onClick"];
}

/** The alert's one action: the kit's small Button, at the trailing edge. */
export function AlertAction({ variant = "secondary", className, children, ...props }: AlertActionProps) {
  return (
    <Button data-slot="alert-action" variant={variant} size="sm" {...props} className={cn(ACTION_CLASS, className)}>
      {children}
    </Button>
  );
}
