import { Children, type ComponentProps, type CSSProperties, type ReactNode } from "react";
import { defineVariants, toggleSpec, useForcedState, type InteractionState } from "@antfabric/ui-core";
import { PartClasses } from "../../lib/part-classes";
import { cn } from "../../lib/utils";
import { Toggle as TogglePrimitive } from "../../primitives/toggle";

export type ToggleVariant = "default" | "outline";
export type ToggleSize = "sm" | "md" | "lg";

const toggle = defineVariants(toggleSpec, { merge: cn });

/** A forced state by the name the variants match (`hover:`, `focus-visible:`, `disabled:` also match `[data-af-force~=…]`). */
const FORCE: Record<InteractionState, string> = { hover: "hover", pressed: "active", focus: "focus-visible", disabled: "disabled" };

/** The label's line, one step over its size. It names no part. */
const LABEL = "block box-border m-0 whitespace-nowrap leading-[1.2]";

/** Every prop of Radix's `Toggle.Root` (a `<button aria-pressed>`) passes through; the ones the docs name are spelt out here. */
export interface ToggleProps extends ComponentProps<typeof TogglePrimitive.Root> {
  /** What names the toggle: its words, an `<Icon>` before them (or alone, with an `aria-label`). */
  children?: ReactNode;
  /** On or off. Left out, the toggle holds its own (start it with `defaultPressed`). */
  pressed?: boolean;
  /** The starting state of a toggle that holds its own. */
  defaultPressed?: boolean;
  /** Called with the value the press moves the toggle to. */
  onPressedChange?: (pressed: boolean) => void;
  /** default is quiet until it is on. outline draws its edge at rest. */
  variant?: ToggleVariant;
  /** sm is the 28px toolbar toggle, md the 32px one (a segment's height), lg the 36px one. */
  size?: ToggleSize;
  disabled?: boolean;
  /** The name of an icon-only toggle. */
  "aria-label"?: string;
  /** Classes over the toggle, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/**
 * A button that is on or off: bold in an editor, mute on a call, a filter. Its name is its words, or the `aria-label` of an icon-only one.
 *
 *   <Toggle pressed={muted} onPressedChange={setMuted} aria-label="Mute"><Icon name="mic-off" /></Toggle>
 */
export function Toggle({ variant = "default", size = "md", className, children, ...props }: ToggleProps) {
  // A catalogue or a check forcing a state (`ForceState`) forces it on the first control below it only.
  const forced = useForcedState();
  const { toggle: toggleClass, "toggle-icon": iconClass } = toggle({ variant, size });
  return (
    <TogglePrimitive.Root data-slot="toggle" data-af-press data-af-force={forced ? FORCE[forced] : undefined} className={cn(toggleClass, className)} {...props}>
      <PartClasses.Provider value={{ icon: { slot: "toggle-icon", className: iconClass } }}>
        {Children.map(children, (child) => (typeof child === "string" || typeof child === "number" ? <span className={LABEL}>{child}</span> : child))}
      </PartClasses.Provider>
    </TogglePrimitive.Root>
  );
}
