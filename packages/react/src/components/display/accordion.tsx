import type { ComponentProps, ReactNode } from "react";
import { accordionSpec, defineVariants, useControllable } from "@antfabric/ui-core";
import { Accordion as AccordionPrimitive } from "../../primitives/accordion";
import { Icon } from "../../lib/icon";
import { PartClasses } from "../../lib/part-classes";
import { cn } from "../../lib/utils";

export type AccordionType = "single" | "multiple";

const accordion = defineVariants(accordionSpec, { merge: cn });

/** The parts' classes, which no variant changes. */
const { "accordion-item": ITEM_CLASS, "accordion-header": HEADER_CLASS, "accordion-trigger": TRIGGER_CLASS, "accordion-content": CONTENT_CLASS } = accordion();

export interface AccordionProps extends Omit<ComponentProps<"div">, "defaultValue" | "dir"> {
  /** The `AccordionItem`s. */
  children?: ReactNode;
  /** single keeps one item open; multiple lets several stay open. */
  type?: AccordionType;
  /** The open item's `value` (single) or the open items' values (multiple). Left out, the accordion holds its own (start it with `defaultValue`). */
  value?: string | string[];
  /** The starting open item or items of an accordion that holds its own. */
  defaultValue?: string | string[];
  /** Single only: whether the open item can be closed by pressing it again. */
  collapsible?: boolean;
  /** No item opens or closes. */
  disabled?: boolean;
  /** Called with the open item's value (single, `""` when none is open) or the open items' values (multiple), as a press leaves them. */
  onValueChange?: (value: string | string[]) => void;
  /** Classes over the root, merged over its own. */
  className?: string;
}

/**
 * A stack of headings that each open their own region. Compose it from its parts:
 *
 *   <Accordion type="single">
 *     <AccordionItem value="shipping"><AccordionTrigger>Shipping</AccordionTrigger><AccordionContent>…</AccordionContent></AccordionItem>
 *   </Accordion>
 */
export function Accordion({ type = "single", value, defaultValue, collapsible = true, disabled = false, onValueChange, className, children, ...props }: AccordionProps) {
  const [open = defaultValue ?? (type === "multiple" ? [] : ""), setOpen] = useControllable<string | string[] | undefined>(value, (next) => onValueChange?.(next as string | string[]));
  const { accordion: rootClass } = accordion();
  const shared = { "data-slot": "accordion", disabled, className: cn(rootClass, className), ...props };
  return (
    <>
      {type === "multiple" ? (
        <AccordionPrimitive.Root type="multiple" value={Array.isArray(open) ? open : open ? [open] : []} onValueChange={(next) => setOpen(next)} {...shared}>
          {children}
        </AccordionPrimitive.Root>
      ) : (
        <AccordionPrimitive.Root type="single" collapsible={collapsible} value={Array.isArray(open) ? (open[0] ?? "") : open} onValueChange={(next) => setOpen(next)} {...shared}>
          {children}
        </AccordionPrimitive.Root>
      )}
    </>
  );
}

export interface AccordionItemProps extends ComponentProps<typeof AccordionPrimitive.Item> {
  /** An `AccordionTrigger` and its `AccordionContent`. */
  children?: ReactNode;
  /** The item's key: what the accordion's `value` holds when it is open. */
  value: string;
  /** This item does not open or close. */
  disabled?: boolean;
  /** Classes over the item, merged over its own. */
  className?: string;
}

/** One item: a heading and the region it opens, parted from the next by a hairline. */
export function AccordionItem({ value, className, children, ...props }: AccordionItemProps) {
  return (
    <AccordionPrimitive.Item data-slot="accordion-item" value={value} className={cn(ITEM_CLASS, className)} {...props}>
      {children}
    </AccordionPrimitive.Item>
  );
}

export interface AccordionTriggerProps extends ComponentProps<typeof AccordionPrimitive.Trigger> {
  /** The item's heading: its words, and anything the app puts before the chevron. */
  children?: ReactNode;
  /** Classes over the trigger, merged over its own. */
  className?: string;
}

/** The item's heading, a button inside an `h3` (`aria-expanded`, `aria-controls`), with the chevron after its words. */
export function AccordionTrigger({ className, children, ...props }: AccordionTriggerProps) {
  const { "accordion-icon": iconClass } = accordion();
  return (
    <AccordionPrimitive.Header data-slot="accordion-header" className={HEADER_CLASS}>
      <AccordionPrimitive.Trigger data-slot="accordion-trigger" className={cn(TRIGGER_CLASS, className)} {...props}>
        {children}
        <PartClasses.Provider value={{ icon: { slot: "accordion-icon", className: iconClass } }}>
          <Icon name="chevron-down" />
        </PartClasses.Provider>
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  );
}

export interface AccordionContentProps extends ComponentProps<typeof AccordionPrimitive.Content> {
  children?: ReactNode;
  /** Keeps the region drawn (hidden) while its item is closed. */
  forceMount?: true;
  /** Classes over the region, merged over its own. */
  className?: string;
}

/** The region an item opens: drawn only while the item is open. */
export function AccordionContent({ className, children, ...props }: AccordionContentProps) {
  return (
    <AccordionPrimitive.Content data-slot="accordion-content" className={cn(CONTENT_CLASS, className)} {...props}>
      {children}
    </AccordionPrimitive.Content>
  );
}
