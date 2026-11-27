import { createContext, useCallback, useContext, useEffect, useRef, useState, type ComponentProps, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { carouselSpec, defineVariants, useStrings, type KitStrings } from "@antfabric/ui-core";
import { useEmblaCarousel, type EmblaOptionsType } from "../../primitives/carousel";
import { announce } from "../../lib/announce";
import { Icon } from "../../lib/icon";
import { PartClasses } from "../../lib/part-classes";
import { cn } from "../../lib/utils";

export type CarouselOrientation = "horizontal" | "vertical";
/** What embla takes (`align`, `loop`, `dragFree`, `startIndex`, `slidesToScroll`, …). The carousel sets `axis` from `orientation`. */
export type CarouselOptions = EmblaOptionsType;

const carousel = defineVariants(carouselSpec, { merge: cn });

interface CarouselState {
  orientation: CarouselOrientation;
  viewportRef: ReturnType<typeof useEmblaCarousel>[0];
  scrollPrev: () => void;
  scrollNext: () => void;
  canScrollPrev: boolean;
  canScrollNext: boolean;
  /** The root's per-instance text, which each part reads its own words from. */
  strings?: Partial<KitStrings["carousel"]>;
}
const CarouselContext = createContext<CarouselState | null>(null);
function useCarousel(part: string): CarouselState {
  const state = useContext(CarouselContext);
  if (!state) throw new Error(`${part} is used inside a Carousel`);
  return state;
}

export interface CarouselProps extends Omit<ComponentProps<"div">, "children"> {
  /** A `CarouselContent` (its `CarouselItem`s), and the `CarouselPrevious` and `CarouselNext` buttons if they are wanted. */
  children?: ReactNode;
  /** horizontal scrolls sideways (the arrow keys left and right); vertical scrolls up and down (give the content a height). */
  orientation?: CarouselOrientation;
  /** Embla's options: `loop`, `align`, `startIndex`, `dragFree`, `slidesToScroll`. */
  opts?: CarouselOptions;
  /** Called with the slide's index (from 0) after the carousel settles on a different one. */
  onSlideChange?: (index: number) => void;
  /** The region's name, which a screen reader reads with "carousel". */
  "aria-label"?: string;
  /** Classes over the root, merged over its own. */
  className?: string;
  /** Overrides the built-in text for this instance. */
  strings?: Partial<KitStrings["carousel"]>;
}

/**
 * Slides that scroll one at a time, by drag or swipe, the Previous and Next buttons, or the arrow keys while focus is inside (embla, behind
 * `primitives/carousel.ts`). Give it a name with `aria-label`; each change of slide is said ("Slide 2 of 5") through the screen-reader announcer.
 *
 *   <Carousel aria-label="Attachments" className="w-80">
 *     <CarouselContent><CarouselItem>…</CarouselItem><CarouselItem>…</CarouselItem></CarouselContent>
 *     <CarouselPrevious /><CarouselNext />
 *   </Carousel>
 */
export function Carousel({ orientation = "horizontal", opts, onSlideChange, className, strings, children, onKeyDownCapture, ...props }: CarouselProps) {
  const s = useStrings("carousel", strings);
  const [viewportRef, api] = useEmblaCarousel({ ...opts, axis: orientation === "horizontal" ? "x" : "y" });
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);
  // The slide the carousel last settled on, so the first draw and a re-init that stays put say nothing.
  const at = useRef<number | null>(null);

  useEffect(() => {
    if (!api) return;
    const sync = () => {
      setCanScrollPrev(api.canScrollPrev());
      setCanScrollNext(api.canScrollNext());
      const index = api.selectedScrollSnap();
      if (at.current !== null && at.current !== index) {
        announce(s("slide", { index: index + 1, count: api.scrollSnapList().length }));
        onSlideChange?.(index);
      }
      at.current = index;
    };
    sync();
    api.on("select", sync).on("reInit", sync);
    return () => void api.off("select", sync).off("reInit", sync);
  }, [api, s, onSlideChange]);

  // Reduced motion: a slide change is a jump, not a glide.
  const jump = () => typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const scrollPrev = useCallback(() => api?.scrollPrev(jump()), [api]);
  const scrollNext = useCallback(() => api?.scrollNext(jump()), [api]);

  const keys = orientation === "horizontal" ? { prev: "ArrowLeft", next: "ArrowRight" } : { prev: "ArrowUp", next: "ArrowDown" };
  const onKeys = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDownCapture?.(e);
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const target = e.target as HTMLElement;
    // A field inside a slide keeps its arrows (caret movement, a select's options).
    if (target.closest?.("input, textarea, select, [contenteditable]:not([contenteditable=false])")) return;
    if (e.key === keys.prev) (e.preventDefault(), scrollPrev());
    else if (e.key === keys.next) (e.preventDefault(), scrollNext());
  };

  const { carousel: rootClass } = carousel({ orientation });
  return (
    <CarouselContext.Provider value={{ orientation, viewportRef, scrollPrev, scrollNext, canScrollPrev, canScrollNext, strings }}>
      <div data-slot="carousel" role="region" aria-roledescription={s("roleDescription")} {...props} onKeyDownCapture={onKeys} className={cn(rootClass, className)}>
        {children}
      </div>
    </CarouselContext.Provider>
  );
}

export interface CarouselContentProps extends ComponentProps<"div"> {
  /** The `CarouselItem`s. */
  children?: ReactNode;
  /** Classes over the track of slides, merged over its own (a vertical carousel needs a height here). */
  className?: string;
  /** Inline style over the classes. */
  style?: CSSProperties;
}

/** The track of slides, inside the clip that hides the ones out of view (slot `carousel-viewport`). */
export function CarouselContent({ className, ...props }: CarouselContentProps) {
  const { orientation, viewportRef } = useCarousel("CarouselContent");
  const { "carousel-viewport": viewportClass, "carousel-content": contentClass } = carousel({ orientation });
  return (
    <div ref={viewportRef} data-slot="carousel-viewport" className={viewportClass}>
      <div data-slot="carousel-content" {...props} className={cn(contentClass, className)} />
    </div>
  );
}

export interface CarouselItemProps extends ComponentProps<"div"> {
  /** What the slide holds. */
  children?: ReactNode;
  /** Classes over the slide, merged over its own (`basis-1/2` shows two at a time). */
  className?: string;
}

/** One slide, as wide as the clip (as tall, vertically) with the gap on its leading side. */
export function CarouselItem({ className, ...props }: CarouselItemProps) {
  const { orientation, strings } = useCarousel("CarouselItem");
  const s = useStrings("carousel", strings);
  const { "carousel-item": itemClass } = carousel({ orientation });
  return <div data-slot="carousel-item" role="group" aria-roledescription={s("slideRoleDescription")} {...props} className={cn(itemClass, className)} />;
}

export interface CarouselPreviousProps extends Omit<ComponentProps<"button">, "children"> {
  /** Classes over the button, merged over its own. */
  className?: string;
}

/** The button that goes to the previous slide: round, over the start edge, dimmed and stopped on the first slide (unless it loops). */
export function CarouselPrevious({ className, ...props }: CarouselPreviousProps) {
  const { orientation, scrollPrev, canScrollPrev, strings } = useCarousel("CarouselPrevious");
  const s = useStrings("carousel", strings);
  const { "carousel-previous": buttonClass, "carousel-icon": iconClass } = carousel({ orientation });
  return (
    <button type="button" data-slot="carousel-previous" aria-label={s("previous")} disabled={!canScrollPrev} {...props} onClick={(e) => { props.onClick?.(e); if (!e.defaultPrevented) scrollPrev(); }} className={cn(buttonClass, className)}>
      <PartClasses.Provider value={{ icon: { slot: "carousel-icon", className: iconClass } }}>
        <Icon name={orientation === "horizontal" ? "chevron-left" : "chevron-up"} />
      </PartClasses.Provider>
    </button>
  );
}

export interface CarouselNextProps extends Omit<ComponentProps<"button">, "children"> {
  /** Classes over the button, merged over its own. */
  className?: string;
}

/** The button that goes to the next slide: round, over the end edge, dimmed and stopped on the last slide (unless it loops). */
export function CarouselNext({ className, ...props }: CarouselNextProps) {
  const { orientation, scrollNext, canScrollNext, strings } = useCarousel("CarouselNext");
  const s = useStrings("carousel", strings);
  const { "carousel-next": buttonClass, "carousel-icon": iconClass } = carousel({ orientation });
  return (
    <button type="button" data-slot="carousel-next" aria-label={s("next")} disabled={!canScrollNext} {...props} onClick={(e) => { props.onClick?.(e); if (!e.defaultPrevented) scrollNext(); }} className={cn(buttonClass, className)}>
      <PartClasses.Provider value={{ icon: { slot: "carousel-icon", className: iconClass } }}>
        <Icon name={orientation === "horizontal" ? "chevron-right" : "chevron-down"} />
      </PartClasses.Provider>
    </button>
  );
}
