import { useEffect, useRef, useState, type ComponentProps, type CSSProperties, type ReactNode } from "react";
import { defineVariants, scrollAreaBars, scrollAreaSpec } from "@antfabric/ui-core";
import { ScrollArea as ScrollAreaPrimitive } from "../../primitives/scroll-area";
import { cn } from "../../lib/utils";

export type ScrollAreaAxis = "y" | "x" | "both";

const scrollArea = defineVariants(scrollAreaSpec, { merge: cn });
const { scrollbar: barClass, thumb: thumbClass } = scrollAreaBars;

export interface ScrollAreaProps extends ComponentProps<typeof ScrollAreaPrimitive.Root> {
  /** What scrolls. */
  children?: ReactNode;
  /** Which way it scrolls. */
  axis?: ScrollAreaAxis;
  /** The region's accessible name. A region that scrolls is focusable, so a keyboard can scroll it, and needs one. */
  "aria-label"?: string;
  /** Classes over the area, merged over its own. Give it a size (`h-64`, `grow`): it scrolls what does not fit. */
  className?: string;
  style?: CSSProperties;
}

/**
 * A region that scrolls, with bars that show up when it does. It takes focus (and the kit's ring) only while it has something to scroll, so a
 * keyboard can reach it with the arrow keys.
 *
 *   <ScrollArea aria-label="Messages" className="h-64">…</ScrollArea>
 */
export function ScrollArea({ axis = "y", className, children, "aria-label": label, ...props }: ScrollAreaProps) {
  const { "scroll-area": rootClass, "scroll-area-viewport": viewportClass } = scrollArea({ axis });
  const viewport = useRef<HTMLDivElement>(null);
  const [scrolls, setScrolls] = useState(false);
  useEffect(() => {
    const el = viewport.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const measure = () => setScrolls((axis !== "x" && el.scrollHeight > el.clientHeight) || (axis !== "y" && el.scrollWidth > el.clientWidth));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    return () => observer.disconnect();
  }, [axis]);
  return (
    <ScrollAreaPrimitive.Root data-slot="scroll-area" aria-label={label} className={cn(rootClass, className)} {...props}>
      <ScrollAreaPrimitive.Viewport ref={viewport} data-slot="scroll-area-viewport" className={viewportClass} {...(scrolls ? { tabIndex: 0, role: "region", "aria-label": label } : {})}>
        {children}
      </ScrollAreaPrimitive.Viewport>
      {axis !== "x" && (
        <ScrollAreaPrimitive.Scrollbar forceMount orientation="vertical" data-slot="scroll-area-scrollbar" className={barClass}>
          <ScrollAreaPrimitive.Thumb data-slot="scroll-area-thumb" className={thumbClass} />
        </ScrollAreaPrimitive.Scrollbar>
      )}
      {axis !== "y" && (
        <ScrollAreaPrimitive.Scrollbar forceMount orientation="horizontal" data-slot="scroll-area-scrollbar" className={barClass}>
          <ScrollAreaPrimitive.Thumb data-slot="scroll-area-thumb" className={thumbClass} />
        </ScrollAreaPrimitive.Scrollbar>
      )}
      {axis === "both" && <ScrollAreaPrimitive.Corner />}
    </ScrollAreaPrimitive.Root>
  );
}
