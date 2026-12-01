import { useCallback, useEffect, useRef, useState, type ComponentProps, type CSSProperties, type ReactNode, type Ref } from "react";
import { defineVariants, scrollAreaBars, scrollAreaSpec } from "@antfabric/ui-core";
import { ScrollArea as ScrollAreaPrimitive } from "../../primitives/scroll-area";
import { setRef } from "../../lib/root-props";
import { cn } from "../../lib/utils";

export type ScrollAreaAxis = "y" | "x" | "both";
/** Whose bars it shows: the kit's `drawn` ones, or the platform's own (`native`). */
export type ScrollAreaScrollbar = "drawn" | "native";

const scrollArea = defineVariants(scrollAreaSpec, { merge: cn });
const { scrollbar: barClass, thumb: thumbClass } = scrollAreaBars;

export interface ScrollAreaProps extends ComponentProps<typeof ScrollAreaPrimitive.Root> {
  /** What scrolls. */
  children?: ReactNode;
  /** Which way it scrolls. */
  axis?: ScrollAreaAxis;
  /**
   * Whose bars it shows. `drawn` (the default) is the kit's own, over Radix. `native` leaves the platform's scrollbars as they are (no Radix
   * bars or thumb, nothing hiding them): the viewport is a plain element that scrolls along `axis`, and `onScroll` runs on it.
   */
  scrollbar?: ScrollAreaScrollbar;
  /** The region's accessible name. A region that scrolls is focusable, so a keyboard can scroll it, and needs one. */
  "aria-label"?: string;
  /** A ref to the viewport, the element that scrolls (`ref` is the root, which does not). Set `scrollTop` on it, or read it, to move the scroll from code. */
  viewportRef?: Ref<HTMLDivElement>;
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
export function ScrollArea({ axis = "y", scrollbar = "drawn", viewportRef, className, children, "aria-label": label, ...props }: ScrollAreaProps) {
  const { "scroll-area": rootClass, "scroll-area-viewport": viewportClass } = scrollArea({ axis, scrollbar });
  const viewport = useRef<HTMLDivElement>(null);
  const viewportCallback = useCallback(
    (el: HTMLDivElement | null) => {
      viewport.current = el;
      setRef(viewportRef, el);
    },
    [viewportRef],
  );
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
  }, [axis, scrollbar]);
  const focusable = scrolls ? ({ tabIndex: 0, role: "region", "aria-label": label } as const) : {};
  if (scrollbar === "native") {
    // Radix's own props (`type`, `scrollHideDelay`, `asChild`) are about its bars and wrapper, which a native area does not have.
    const { type: _type, scrollHideDelay: _hide, asChild: _asChild, onScroll, ...rest } = props;
    return (
      <div data-slot="scroll-area" aria-label={label} className={cn(rootClass, className)} {...rest}>
        <div ref={viewportCallback} data-slot="scroll-area-viewport" className={viewportClass} onScroll={onScroll} {...focusable}>
          {children}
        </div>
      </div>
    );
  }
  return (
    <ScrollAreaPrimitive.Root data-slot="scroll-area" aria-label={label} className={cn(rootClass, className)} {...props}>
      <ScrollAreaPrimitive.Viewport ref={viewportCallback} data-slot="scroll-area-viewport" className={viewportClass} {...focusable}>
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
