import { Children, isValidElement, useEffect, type ComponentProps, type CSSProperties, type MouseEventHandler, type ReactNode } from "react";
import { buttonSpec, defineVariants, useForcedState, useStrings, type InteractionState, type KitStrings } from "@antfabric/ui-core";
import { Slot } from "../../primitives/slot";
import { announce } from "../../lib/announce";
import { Icon, Spinner } from "../../lib/icon";
import { PartClasses } from "../../lib/part-classes";
import { cn } from "../../lib/utils";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "soft" | "ink" | "destructive";
export type ButtonSize = "sm" | "md" | "lg" | "icon" | "icon-sm" | "icon-lg";

const button = defineVariants(buttonSpec, { merge: cn });

/** A forced state by the name the variants match (`hover:`, `active:`, `focus-visible:`, `disabled:` also match `[data-af-force~=…]`). */
const FORCE: Record<InteractionState, string> = { hover: "hover", pressed: "active", focus: "focus-visible", disabled: "disabled" };

/** The label: text children on one line, truncated, so a long label never grows the button's height. It names no part. */
const LABEL = "block box-border m-0 min-w-0 wrap-anywhere truncate leading-[1.2]";

/** Every prop of a `<button>` passes through; the ones the docs name are spelt out here. */
export interface ButtonProps extends ComponentProps<"button"> {
  /** The content, in order: an `<Icon>` before the words, the words, an `<Icon>` after them, a `<Kbd>` for the shortcut. An icon size holds one `<Icon>`, or a person's `<Avatar>`, and a `<Badge>` for a count. */
  children?: ReactNode;
  /** primary is the brand fill: one per view. destructive is for an action that cannot be undone. */
  variant?: ButtonVariant;
  /** sm, md and lg are heights for words. icon and icon-sm are a square with one glyph (an icon button's md and sm), icon-lg a larger one: name it with `aria-label`, which is also its tooltip. */
  size?: ButtonSize;
  /** Names an icon-only button, and is its tooltip (the native `title`) when it has none of its own. */
  "aria-label"?: string;
  /** Toggled on, for an icon size: the coral wash, and the state a screen reader reads. Press it with `onClick`: the app owns the state. */
  "aria-pressed"?: boolean;
  /** Draws the button's look on its one child instead of a `<button>` (a link: `<Button asChild><a href="…">Docs</a></Button>`). */
  asChild?: boolean;
  /** Shows a spinner in place of the leading icon and blocks presses. The label stays, so the width does not change. */
  loading?: boolean;
  /** Takes the button out of the tab order and greys it. A loading button is not disabled: it keeps focus. */
  disabled?: boolean;
  /** What it does inside a form: `submit` sends it, `reset` clears it, `button` (the default) does neither. */
  type?: "button" | "submit" | "reset";
  /** Classes over the root, merged over the button's own (`self-stretch w-full` stretches it). */
  className?: string;
  style?: CSSProperties;
  /** The press: a click, Enter or Space. Not called while loading. */
  onClick?: MouseEventHandler<HTMLButtonElement>;
  /** Overrides the built-in text for this instance. */
  strings?: Partial<KitStrings["button"]>;
}

/**
 * The one way to start an action. Its children are its content, in order: an `<Icon>` before the words, the words, an `<Icon>` after them, a
 * `<Kbd>` for the shortcut. The button styles each (`button-icon`, `button-shortcut`) and wraps text in its one-line label.
 *
 *   <Button variant="destructive" onClick={remove}><Icon name="trash-2" />Delete channel</Button>
 */
export function Button({ variant = "primary", size = "md", asChild = false, loading = false, disabled = false, type = "button", className, children, onClick, strings, ...props }: ButtonProps) {
  // An icon button has no words, so its name is its tooltip too (1.2's icon Button drew `title={label}`).
  const named = size.startsWith("icon") && props.title === undefined ? props["aria-label"] : undefined;
  const s = useStrings("button", strings);
  // A catalogue or a check forcing a state (`ForceState`) forces it on the first control below it only: this one writes it on itself when it is that one.
  const forced = useForcedState();
  const classes = button({ variant, size });
  const { button: rootClass, "button-icon": iconClass, "button-spinner": spinnerClass, "button-shortcut": shortcutClass } = classes;
  // The wait is said once, when it starts; the spinner is hidden, as the button's own name and `aria-busy` carry the state.
  const loadingSaid = s("loading");
  useEffect(() => {
    if (loading) announce(loadingSaid);
  }, [loading, loadingSaid]);
  const Comp = asChild ? Slot.Root : "button";
  return (
    <Comp
      data-slot="button"
      data-af-press
      data-af-force={forced ? FORCE[forced] : undefined}
      {...(asChild ? {} : { type })}
      // Loading keeps focus: only a real `disabled` takes the button out of the tab order.
      disabled={disabled}
      aria-disabled={loading || undefined}
      aria-busy={loading || undefined}
      title={named}
      className={cn(rootClass, className)}
      onClick={(e) => {
        if (loading) {
          e.preventDefault();
          return;
        }
        onClick?.(e);
      }}
      {...props}
    >
      {asChild ? (
        children
      ) : (
        <PartClasses.Provider
          value={{
            icon: { slot: "button-icon", className: iconClass },
            spinner: { slot: "button-spinner", className: spinnerClass },
            kbd: { slot: "button-shortcut", className: shortcutClass },
          }}
        >
          {loading && <Spinner decorative />}
          {content(children, loading)}
        </PartClasses.Provider>
      )}
    </Comp>
  );
}

/** Text in the label span, the rest as given; while loading the spinner stands in for a leading `<Icon>`. */
function content(children: ReactNode, loading: boolean): ReactNode[] {
  const list = Children.toArray(children);
  const leadingIcon = isValidElement(list[0]) && list[0].type === Icon;
  return list.map((child, i) => {
    if (loading && i === 0 && leadingIcon) return null;
    if (typeof child === "string" || typeof child === "number") return <span key={`label-${i}`} className={LABEL}>{child}</span>;
    return child;
  });
}
