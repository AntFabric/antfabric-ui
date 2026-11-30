import { Children, createContext, useContext, type ReactNode } from "react";
import { Text, type ViewStyle } from "react-native";
import { collapsibleSpec, defineVariants, useControllable } from "@antfabric/ui-core";
import { slotProps } from "../../lib/part-classes";
import { usePress } from "../../lib/press";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { fontScale } from "../../lib/type";
import { nativeClasses, splitType } from "../../lib/utils";
import * as CollapsiblePrimitive from "../../primitives/collapsible";

/** The web's spec, as the phone applies it (`nativeClasses`: what a view already is left out). */
const collapsible = defineVariants(collapsibleSpec, { merge: nativeClasses });

export interface CollapsibleProps extends RootProps {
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
  style?: ViewStyle;
}

/** What the trigger and the content read from the root (the root's id, for the parts' test ids). */
const RootId = createContext<string | undefined>(undefined);

/** One region a trigger opens and closes: a disclosure, so it is `expanded` (an overlay is `open`). The same parts and names as the web's. */
export function Collapsible({ expanded, defaultExpanded = false, disabled = false, onExpandedChange, className, style, testID, children, ...rest }: CollapsibleProps) {
  const [open = defaultExpanded, setOpen] = useControllable(expanded, onExpandedChange);
  const { collapsible: rootClass } = collapsible();
  return (
    <RootId.Provider value={testID}>
      <CollapsiblePrimitive.Root
        testID={partId(testID, "collapsible", "root")}
        {...slotProps("collapsible")}
        open={open}
        onOpenChange={(next) => setOpen(next)}
        disabled={disabled}
        {...rootProps(rest)}
        className={nativeClasses(rootClass, className)}
        style={style}
      >
        {children}
      </CollapsiblePrimitive.Root>
    </RootId.Provider>
  );
}

export interface CollapsibleTriggerProps extends RootProps {
  /** Its words (drawn in the trigger's type), or any content. */
  children?: ReactNode;
  /** Draws the trigger on its one child (a Button) instead of a Pressable of its own. */
  asChild?: boolean;
  disabled?: boolean;
  /** Classes over the trigger, merged over its own. */
  className?: string;
  style?: ViewStyle;
}

/** The control that opens and closes the region. With `asChild` it is the app's own Button. */
export function CollapsibleTrigger({ asChild = false, disabled = false, className, style, testID, children, ...rest }: CollapsibleTriggerProps) {
  const rootId = useContext(RootId);
  const press = usePress({ disabled });
  const { "collapsible-trigger": triggerClass } = collapsible();
  const { view, text } = splitType(triggerClass);
  const force = press.pressed ? "active" : press.focused ? "focus-visible" : undefined;
  return (
    <CollapsiblePrimitive.Trigger
      testID={testID ?? partId(rootId, "collapsible", "trigger")}
      {...slotProps("collapsible-trigger")}
      asChild={asChild}
      disabled={press.disabled}
      {...press.handlers}
      {...rootProps(rest)}
      className={asChild ? className : nativeClasses(view, className)}
      data-af-force={asChild ? undefined : force}
      style={style}
    >
      {asChild
        ? children
        : Children.map(children, (child) =>
            typeof child === "string" || typeof child === "number" ? (
              <Text maxFontSizeMultiplier={fontScale.control} className={text} data-af-force={force}>
                {child}
              </Text>
            ) : (
              child
            ),
          )}
    </CollapsiblePrimitive.Trigger>
  );
}

export interface CollapsibleContentProps extends RootProps {
  children?: ReactNode;
  /** Keeps the region drawn (hidden) while it is closed. */
  forceMount?: true;
  /** Classes over the region, merged over its own. */
  className?: string;
  style?: ViewStyle;
}

/** The region the trigger opens: drawn only while open. */
export function CollapsibleContent({ className, style, testID, children, forceMount, ...rest }: CollapsibleContentProps) {
  const rootId = useContext(RootId);
  const { "collapsible-content": contentClass } = collapsible();
  return (
    <CollapsiblePrimitive.Content testID={testID ?? partId(rootId, "collapsible", "content")} {...slotProps("collapsible-content")} forceMount={forceMount} {...rootProps(rest)} className={nativeClasses(contentClass, className)} style={style}>
      {children}
    </CollapsiblePrimitive.Content>
  );
}
