import { Children, createContext, useContext, type ComponentProps, type CSSProperties, type ReactNode } from "react";
import { defineVariants, resizableSpec } from "@antfabric/ui-core";
import { Panel, PanelGroup, PanelResizeHandle } from "../../primitives/resizable";
import { Icon } from "../../lib/icon";
import { PartClasses } from "../../lib/part-classes";
import { cn } from "../../lib/utils";

export type ResizableDirection = "horizontal" | "vertical";

const resizable = defineVariants(resizableSpec, { merge: cn });
const { "resizable-panel": PANEL_CLASS, "resizable-handle": HANDLE_CLASS, "resizable-grip": GRIP_CLASS, "resizable-grip-icon": GRIP_ICON_CLASS } = resizable();

/** The group's direction, which a handle draws its grip by (the library writes it on the handle too). */
const GroupDirection = createContext<ResizableDirection>("horizontal");

export interface ResizableProps extends Omit<ComponentProps<typeof PanelGroup>, "direction" | "className" | "onLayout"> {
  /** `ResizablePanel`s with a `ResizableHandle` between each pair. */
  children?: ReactNode;
  /** horizontal: panels side by side, parted by vertical lines. vertical: panels stacked, parted by horizontal lines. */
  direction?: ResizableDirection;
  /** Called with the sizes (percentages of the group, in order) as a drag or a key leaves them. */
  onLayout?: (sizes: number[]) => void;
  /** Saves the sizes in the browser (`localStorage`) under this key and restores them next time. */
  autoSaveId?: string;
  /** Classes over the group, merged over its own (give it a height: it fills what it is given). */
  className?: string;
  /** Inline style over the classes (its height, where a class is not at hand). */
  style?: CSSProperties;
}

/**
 * Panels side by side or stacked, parted by handles you drag or move with the arrow keys (the library's: `react-resizable-panels` 3.0.6 behind
 * `primitives/resizable.ts`). Each panel names its `defaultSize` as a percentage of the group, and may name a `minSize` and a `maxSize`.
 *
 *   <ResizablePanelGroup direction="horizontal" className="h-96">
 *     <ResizablePanel defaultSize={36} minSize={20}>List</ResizablePanel><ResizableHandle withHandle /><ResizablePanel>Reading pane</ResizablePanel>
 *   </ResizablePanelGroup>
 */
export function ResizablePanelGroup({ direction = "horizontal", className, style, ...props }: ResizableProps) {
  const { "resizable-panel-group": groupClass } = resizable({ direction });
  return (
    <GroupDirection.Provider value={direction}>
      {/* The library sizes the group with an inline 100% by 100%; leaving both to the classes lets a product's `h-96` (or its parent) decide. */}
      {/* A group with another number of panels and handles is a new group: the library keeps a layout per panel and fails on one that gains or loses panels in place. */}
      <PanelGroup key={Children.count(props.children)} data-slot="resizable-panel-group" direction={direction} className={cn(groupClass, className)} style={{ height: undefined, width: undefined, ...style }} {...props} />
    </GroupDirection.Provider>
  );
}

export type ResizablePanelGroupProps = ResizableProps;

/** The bare id of the component is its group (`Thing`, the docs' `use: "resizable"`). */
export const Resizable = ResizablePanelGroup;

export interface ResizablePanelProps extends Omit<ComponentProps<typeof Panel>, "className"> {
  /** What the panel holds. */
  children?: ReactNode;
  /** Its size at first, as a percentage of the group. Panels that name none share what the others leave. */
  defaultSize?: number;
  /** The least it can be dragged to, as a percentage. */
  minSize?: number;
  /** The most it can be dragged to, as a percentage. */
  maxSize?: number;
  /** It may be dragged shut (to `collapsedSize`), or shut and opened with Enter on its handle. */
  collapsible?: boolean;
  /** Classes over the panel, merged over its own. */
  className?: string;
}

/** One panel of a group: a column that may shrink. */
export function ResizablePanel({ className, ...props }: ResizablePanelProps) {
  return <Panel data-slot="resizable-panel" className={cn(PANEL_CLASS, className)} {...props} />;
}

export interface ResizableHandleProps extends Omit<ComponentProps<typeof PanelResizeHandle>, "className" | "children"> {
  /** Draws a grip on the line, so it can be seen and found. */
  withHandle?: boolean;
  /** It cannot be dragged or moved with the keys. */
  disabled?: boolean;
  /** Classes over the handle, merged over its own. */
  className?: string;
}

/**
 * The line between two panels: drag it, or focus it and press the arrow keys (Home and End take it to either end; Enter shuts or opens a
 * collapsible panel). It is a `separator` that the library names (`aria-valuenow` is the panel's size), with the kit's focus ring.
 */
export function ResizableHandle({ withHandle = false, className, ...props }: ResizableHandleProps) {
  const direction = useContext(GroupDirection);
  return (
    <PanelResizeHandle data-slot="resizable-handle" className={cn(HANDLE_CLASS, className)} {...props}>
      {withHandle && (
        <div data-slot="resizable-grip" data-panel-group-direction={direction} className={GRIP_CLASS}>
          <PartClasses.Provider value={{ icon: { slot: "resizable-grip-icon", className: GRIP_ICON_CLASS } }}>
            <Icon name="grip-vertical" />
          </PartClasses.Provider>
        </div>
      )}
    </PanelResizeHandle>
  );
}
