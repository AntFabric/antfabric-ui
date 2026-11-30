import { Children, createContext, useContext, type ReactNode } from "react";
import { Text, type ViewStyle } from "react-native";
import { accordionSpec, defineVariants, useControllable } from "@antfabric/ui-core";
import { Icon } from "../../lib/icon";
import { PartClasses, slotProps } from "../../lib/part-classes";
import { usePress } from "../../lib/press";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { fontScale } from "../../lib/type";
import { nativeClasses, splitType } from "../../lib/utils";
import * as AccordionPrimitive from "../../primitives/accordion";

export type AccordionType = "single" | "multiple";

/** The web's spec, as the phone applies it (`nativeClasses`: what a view already is left out). */
const accordion = defineVariants(accordionSpec, { merge: nativeClasses });

/** The root's id, for the parts' test ids. */
const RootId = createContext<string | undefined>(undefined);

export interface AccordionProps extends RootProps {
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
  /** Called with the open item's value (single, `""` when none is open) or the open items' values (multiple), as a tap leaves them. */
  onValueChange?: (value: string | string[]) => void;
  /** Classes over the root, merged over its own. */
  className?: string;
  style?: ViewStyle;
}

/** A stack of headings that each open their own region. The same parts and names as the web's, on the vendored rn-primitives Accordion. */
export function Accordion({ type = "single", value, defaultValue, collapsible = true, disabled = false, onValueChange, className, style, testID, children, ...rest }: AccordionProps) {
  const [open = defaultValue ?? (type === "multiple" ? [] : ""), setOpen] = useControllable<string | string[] | undefined>(value, (next) => onValueChange?.(next as string | string[]));
  const { accordion: rootClass } = accordion();
  const shared = {
    testID: partId(testID, "accordion", "root"),
    ...slotProps("accordion"),
    disabled,
    ...rootProps(rest),
    className: nativeClasses(rootClass, className),
    style,
  };
  return (
    <RootId.Provider value={testID}>
      {type === "multiple" ? (
        <AccordionPrimitive.Root type="multiple" value={Array.isArray(open) ? open : open ? [open] : []} onValueChange={(next) => setOpen(next)} {...shared}>
          {children}
        </AccordionPrimitive.Root>
      ) : (
        <AccordionPrimitive.Root type="single" collapsible={collapsible} value={Array.isArray(open) ? open[0] || undefined : open || undefined} onValueChange={(next) => setOpen(next ?? "")} {...shared}>
          {children}
        </AccordionPrimitive.Root>
      )}
    </RootId.Provider>
  );
}

export interface AccordionItemProps extends RootProps {
  /** An `AccordionTrigger` and its `AccordionContent`. */
  children?: ReactNode;
  /** The item's key: what the accordion's `value` holds when it is open. */
  value: string;
  /** This item does not open or close. */
  disabled?: boolean;
  /** Classes over the item, merged over its own. */
  className?: string;
  style?: ViewStyle;
}

/** One item: a heading and the region it opens, parted from the next by a hairline. */
export function AccordionItem({ value, disabled, className, style, testID, children, ...rest }: AccordionItemProps) {
  const rootId = useContext(RootId);
  const { "accordion-item": itemClass } = accordion();
  return (
    <AccordionPrimitive.Item testID={testID ?? partId(rootId, "accordion", "item")} {...slotProps("accordion-item")} value={value} disabled={disabled} {...rootProps(rest)} className={nativeClasses(itemClass, className)} style={style}>
      {children}
    </AccordionPrimitive.Item>
  );
}

export interface AccordionTriggerProps extends RootProps {
  /** The item's heading: its words (drawn in the trigger's type), and anything the app puts before the chevron. */
  children?: ReactNode;
  /** Classes over the trigger, merged over its own. */
  className?: string;
  style?: ViewStyle;
}

/** The item's heading, with the chevron after its words (up while the item is open). */
export function AccordionTrigger({ className, style, testID, children, ...rest }: AccordionTriggerProps) {
  const rootId = useContext(RootId);
  const { isExpanded, disabled: itemDisabled } = AccordionPrimitive.useItemContext();
  const press = usePress({ disabled: !!itemDisabled });
  const { "accordion-header": headerClass, "accordion-trigger": triggerClass, "accordion-icon": iconClass } = accordion();
  const { view, text } = splitType(triggerClass);
  const force = press.pressed ? "active" : press.focused ? "focus-visible" : undefined;
  return (
    <AccordionPrimitive.Header testID={partId(rootId, "accordion", "header")} {...slotProps("accordion-header")} className={headerClass}>
      <AccordionPrimitive.Trigger
        testID={testID ?? partId(rootId, "accordion", "trigger")}
        {...slotProps("accordion-trigger")}
        {...press.handlers}
        {...rootProps(rest)}
        className={nativeClasses(view, className)}
        data-af-force={force}
        style={style}
      >
        <PartClasses.Provider value={{ icon: { slot: "accordion-icon", className: iconClass, colorClassName: "text-muted-foreground", force, testID: partId(rootId, "accordion", "icon") } }}>
          {Children.map(children, (child) =>
            typeof child === "string" || typeof child === "number" ? (
              <Text className={nativeClasses(text, "flex-1")} maxFontSizeMultiplier={fontScale.control} data-af-force={force}>
                {child}
              </Text>
            ) : (
              child
            ),
          )}
          <Icon name={isExpanded ? "chevron-up" : "chevron-down"} />
        </PartClasses.Provider>
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  );
}

export interface AccordionContentProps extends RootProps {
  /** The words of the region (drawn in its type), or any content. */
  children?: ReactNode;
  /** Keeps the region drawn (hidden) while its item is closed. */
  forceMount?: true;
  /** Classes over the region, merged over its own. */
  className?: string;
  style?: ViewStyle;
}

/** The region an item opens: drawn only while the item is open. */
export function AccordionContent({ className, style, testID, children, forceMount, ...rest }: AccordionContentProps) {
  const rootId = useContext(RootId);
  const { "accordion-content": contentClass } = accordion();
  const { view, text } = splitType(contentClass);
  return (
    <AccordionPrimitive.Content testID={testID ?? partId(rootId, "accordion", "content")} {...slotProps("accordion-content")} forceMount={forceMount} {...rootProps(rest)} className={nativeClasses(view, className)} style={style}>
      {Children.map(children, (child) =>
        typeof child === "string" || typeof child === "number" ? (
          <Text className={text} maxFontSizeMultiplier={fontScale.content}>
            {child}
          </Text>
        ) : (
          child
        ),
      )}
    </AccordionPrimitive.Content>
  );
}
