import type { ComponentProps, ReactNode } from "react";
import { collapsibleSpec, defineVariants, useControllable } from "@antfabric/ui-core";
import { Collapsible as CollapsiblePrimitive } from "../../primitives/collapsible";
import { cn } from "../../lib/utils";

const collapsible = defineVariants(collapsibleSpec, { merge: cn });

/** The parts' classes, which no variant changes. */
const { "collapsible-trigger": TRIGGER_CLASS, "collapsible-content": CONTENT_CLASS } = collapsible();

export interface CollapsibleProps extends Omit<ComponentProps<typeof CollapsiblePrimitive.Root>, "open" | "defaultOpen" | "onOpenChange"> {
  /** The `CollapsibleTrigger` and the `CollapsibleContent` it opens. */
  children?: ReactNode;
  /** Whether the region is open. Left out, the collapsible holds its own (start it with `defaultExpanded`). */
  expanded?: boolean;
  /** The starting state of a collapsible that holds its own. */
  defaultExpanded?: boolean;
  /** No press opens or closes it. */
  disabled?: boolean;
  /** Called with whether the region is open, as a press leaves it. */
  onExpandedChange?: (expanded: boolean) => void;
  /** Classes over the root, merged over its own. */
  className?: string;
}

/**
 * One region a trigger opens and closes: a disclosure, so it is `expanded` (an overlay is `open`). Compose it from its parts:
 *
 *   <Collapsible><CollapsibleTrigger asChild><Button variant="ghost">Show details</Button></CollapsibleTrigger><CollapsibleContent>…</CollapsibleContent></Collapsible>
 */
export function Collapsible({ expanded, defaultExpanded = false, onExpandedChange, className, children, ...props }: CollapsibleProps) {
  const [open = defaultExpanded, setOpen] = useControllable(expanded, onExpandedChange);
  const { collapsible: rootClass } = collapsible();
  return (
    <CollapsiblePrimitive.Root data-slot="collapsible" open={open} onOpenChange={(next) => setOpen(next)} className={cn(rootClass, className)} {...props}>
      {children}
    </CollapsiblePrimitive.Root>
  );
}

export interface CollapsibleTriggerProps extends ComponentProps<typeof CollapsiblePrimitive.Trigger> {
  children?: ReactNode;
  /** Draws the trigger on its one child (a Button) instead of a button of its own. */
  asChild?: boolean;
  /** No press opens or closes it. */
  disabled?: boolean;
  /** Classes over the trigger, merged over its own. */
  className?: string;
}

/** The control that opens and closes the region (`aria-expanded`, `aria-controls`). With `asChild` it is the app's own Button. */
export function CollapsibleTrigger({ asChild = false, className, children, ...props }: CollapsibleTriggerProps) {
  return (
    <CollapsiblePrimitive.Trigger data-slot="collapsible-trigger" asChild={asChild} className={asChild ? className : cn(TRIGGER_CLASS, className)} {...props}>
      {children}
    </CollapsiblePrimitive.Trigger>
  );
}

export interface CollapsibleContentProps extends ComponentProps<typeof CollapsiblePrimitive.Content> {
  children?: ReactNode;
  /** Keeps the region drawn (hidden) while it is closed. */
  forceMount?: true;
  /** Classes over the region, merged over its own. */
  className?: string;
}

/** The region the trigger opens: drawn only while open. */
export function CollapsibleContent({ className, children, ...props }: CollapsibleContentProps) {
  return (
    <CollapsiblePrimitive.Content data-slot="collapsible-content" className={cn(CONTENT_CLASS, className)} {...props}>
      {children}
    </CollapsiblePrimitive.Content>
  );
}
