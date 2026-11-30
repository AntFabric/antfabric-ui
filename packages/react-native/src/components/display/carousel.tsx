import { Children, createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Pressable, ScrollView, View, type LayoutChangeEvent, type NativeScrollEvent, type NativeSyntheticEvent, type ViewStyle } from "react-native";
import { carouselSpec, defineVariants, useStrings, type KitStrings } from "@antfabric/ui-core";
import { announce } from "../../lib/a11y";
import { Icon } from "../../lib/icon";
import { useReducedMotion } from "../../lib/motion";
import { PartClasses, slotProps } from "../../lib/part-classes";
import { usePress } from "../../lib/press";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { nativeClasses } from "../../lib/utils";

export type CarouselOrientation = "horizontal" | "vertical";
/** What the phone reads of the web's `opts`: where it starts and whether Previous and Next wrap round. (The web's embla takes more.) */
export interface CarouselOptions {
  /** The slide it starts on (from 0). */
  startIndex?: number;
  /** Previous on the first slide goes to the last, and Next on the last to the first. */
  loop?: boolean;
}

/** The web's spec, as the phone applies it (`nativeClasses`: what a view already is left out). */
const carousel = defineVariants(carouselSpec, { merge: nativeClasses });

interface CarouselState {
  orientation: CarouselOrientation;
  /** The list's measured length along its axis: what each slide is (0 until measured). */
  size: number;
  canScrollPrev: boolean;
  canScrollNext: boolean;
  scrollPrev: () => void;
  scrollNext: () => void;
  /** The root's per-instance text, which each part reads its own words from. */
  strings?: Partial<KitStrings["carousel"]>;
  rootId: string | undefined;
  /** What `CarouselContent` registers: the list's handle and what the slides report. */
  register: (scrollTo: ((index: number, animated: boolean) => void) | null, count: number) => void;
  settle: (index: number) => void;
  setSize: (size: number) => void;
  start: number;
}
const CarouselContext = createContext<CarouselState | null>(null);
function useCarousel(part: string): CarouselState {
  const state = useContext(CarouselContext);
  if (!state) throw new Error(`${part} is used inside a Carousel`);
  return state;
}

export interface CarouselProps extends RootProps {
  /** A `CarouselContent` (its `CarouselItem`s), and the `CarouselPrevious` and `CarouselNext` buttons if they are wanted. */
  children?: ReactNode;
  /** horizontal pages sideways; vertical pages up and down (give the root a height). */
  orientation?: CarouselOrientation;
  /** `startIndex` and `loop` (the web's embla reads more). */
  opts?: CarouselOptions;
  /** Called with the slide's index (from 0) after the carousel settles on a different one. */
  onSlideChange?: (index: number) => void;
  /** Classes over the root, merged over its own. */
  className?: string;
  style?: ViewStyle;
  /** Overrides the built-in text for this instance. */
  strings?: Partial<KitStrings["carousel"]>;
}

/**
 * Slides that page one at a time: swipe, or the Previous and Next buttons. A paging horizontal (or vertical) `ScrollView` (not a virtualised list, so a carousel can sit in a scrolling page; carousels hold few slides). Each change of slide is
 * said ("Slide 2 of 5") through VoiceOver and TalkBack.
 */
export function Carousel({ orientation = "horizontal", opts, onSlideChange, className, style, testID, strings, children, ...rest }: CarouselProps) {
  const s = useStrings("carousel", strings);
  const reduced = useReducedMotion();
  const loop = !!opts?.loop;
  const start = Math.max(0, Math.floor(opts?.startIndex ?? 0));
  const [index, setIndex] = useState(start);
  const [count, setCount] = useState(0);
  const [size, setSize] = useState(0);
  const list = useRef<((index: number, animated: boolean) => void) | null>(null);
  const shown = useRef(start);
  const countRef = useRef(0);
  countRef.current = count;

  const register = useCallback((l: ((index: number, animated: boolean) => void) | null, n: number) => {
    list.current = l;
    setCount(n);
  }, []);
  // The slide the list settled on (a swipe, or a button's scroll arriving): said once, when it differs.
  const settle = (next: number) => {
    setIndex(next);
    if (next === shown.current) return;
    shown.current = next;
    announce(s("slide", { index: next + 1, count: countRef.current }));
    onSlideChange?.(next);
  };

  const go = (to: number) => {
    if (!count) return;
    const next = loop ? (to + count) % count : Math.min(count - 1, Math.max(0, to));
    list.current?.(next, !reduced);
    // The list reports a scroll that was not animated by no momentum end: settle at once.
    if (reduced) settle(next);
  };
  const scrollPrev = () => go(index - 1);
  const scrollNext = () => go(index + 1);

  const { carousel: rootClass } = carousel({ orientation });
  return (
    <CarouselContext.Provider
      value={{ orientation, size, canScrollPrev: loop ? count > 1 : index > 0, canScrollNext: loop ? count > 1 : index < count - 1, scrollPrev, scrollNext, strings, rootId: testID, register, settle, setSize, start }}
    >
      <View testID={partId(testID, "carousel", "root")} {...slotProps("carousel")} {...rootProps(rest)} className={nativeClasses(rootClass, className)} style={style}>
        {children}
      </View>
    </CarouselContext.Provider>
  );
}

export interface CarouselContentProps extends RootProps {
  /** The `CarouselItem`s. */
  children?: ReactNode;
  /** Classes over the list, merged over its own (a vertical carousel needs a height here). */
  className?: string;
  style?: ViewStyle;
}

/** The slides, as a paging `ScrollView` (one page per slide). */
export function CarouselContent({ className, style, testID, children, ...rest }: CarouselContentProps) {
  const { orientation, size, rootId, register, settle, setSize, start } = useCarousel("CarouselContent");
  const slides = Children.toArray(children);
  const horizontal = orientation === "horizontal";
  const ref = useRef<ScrollView | null>(null);
  const sizeRef = useRef(size);
  sizeRef.current = size;
  useEffect(() => {
    register((index, animated) => {
      const at = index * sizeRef.current;
      ref.current?.scrollTo(horizontal ? { x: at, animated } : { y: at, animated });
    }, slides.length);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the count is what the carousel needs to follow
  }, [slides.length, register, horizontal]);
  // Once the list has a length, it opens on its first slide (`opts.startIndex`).
  const opened = useRef(false);
  useEffect(() => {
    if (size > 0 && !opened.current) {
      opened.current = true;
      if (start > 0 && start < slides.length) ref.current?.scrollTo(horizontal ? { x: start * size, animated: false } : { y: start * size, animated: false });
    }
  }, [size, start, slides.length, horizontal]);
  const onLayout = (e: LayoutChangeEvent) => setSize(Math.round(horizontal ? e.nativeEvent.layout.width : e.nativeEvent.layout.height));
  const onEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (size <= 0) return;
    const at = horizontal ? e.nativeEvent.contentOffset.x : e.nativeEvent.contentOffset.y;
    settle(Math.min(slides.length - 1, Math.max(0, Math.round(at / size))));
  };
  return (
    <ScrollView
      ref={ref}
      testID={testID ?? partId(rootId, "carousel", "content")}
      {...slotProps("carousel-content")}
      {...rootProps(rest)}
      className={className}
      style={style}
      horizontal={horizontal}
      pagingEnabled
      snapToInterval={size > 0 ? size : undefined}
      decelerationRate="fast"
      showsHorizontalScrollIndicator={false}
      showsVerticalScrollIndicator={false}
      nestedScrollEnabled
      scrollEventThrottle={16}
      onLayout={onLayout}
      onMomentumScrollEnd={onEnd}
    >
      {slides}
    </ScrollView>
  );
}

export interface CarouselItemProps extends RootProps {
  /** What the slide holds. */
  children?: ReactNode;
  /** Classes over the slide, merged over its own. */
  className?: string;
  style?: ViewStyle;
}

/** One slide: a page of the list, as wide as it (as tall, vertically). */
export function CarouselItem({ className, style, testID, children, ...rest }: CarouselItemProps) {
  const { orientation, size, rootId } = useCarousel("CarouselItem");
  const { "carousel-item": itemClass } = carousel({ orientation });
  const fit = size > 0 ? (orientation === "horizontal" ? { width: size } : { height: size }) : undefined;
  return (
    <View testID={testID ?? partId(rootId, "carousel", "item")} {...slotProps("carousel-item")} {...rootProps(rest)} className={nativeClasses(itemClass, className)} style={[fit, style]}>
      {children}
    </View>
  );
}

interface CarouselButtonProps extends RootProps {
  /** Classes over the button, merged over its own. */
  className?: string;
  style?: ViewStyle;
}

export interface CarouselPreviousProps extends RootProps {
  /** Classes over the button, merged over its own. */
  className?: string;
  style?: ViewStyle;
}

export interface CarouselNextProps extends RootProps {
  /** Classes over the button, merged over its own. */
  className?: string;
  style?: ViewStyle;
}

function CarouselButton({ way, label, className, style, testID, rest }: CarouselButtonProps & { way: "previous" | "next"; label: string; rest: object }) {
  const { orientation, scrollPrev, scrollNext, canScrollPrev, canScrollNext, rootId } = useCarousel(way === "previous" ? "CarouselPrevious" : "CarouselNext");
  const can = way === "previous" ? canScrollPrev : canScrollNext;
  const press = usePress({ disabled: !can });
  const { "carousel-previous": previousClass, "carousel-next": nextClass, "carousel-icon": iconClass } = carousel({ orientation });
  const force = press.pressed ? "active" : press.focused ? "focus-visible" : undefined;
  const icon = way === "previous" ? (orientation === "horizontal" ? "chevron-left" : "chevron-up") : orientation === "horizontal" ? "chevron-right" : "chevron-down";
  return (
    <Pressable
      testID={testID ?? partId(rootId, "carousel", way)}
      {...slotProps(way === "previous" ? "carousel-previous" : "carousel-next")}
      {...press.handlers}
      {...rootProps(rest)}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: press.disabled }}
      disabled={press.disabled}
      onPress={() => (way === "previous" ? scrollPrev() : scrollNext())}
      className={nativeClasses(way === "previous" ? previousClass : nextClass, className)}
      data-af-force={force}
      style={style}
    >
      <PartClasses.Provider value={{ icon: { slot: "carousel-icon", className: iconClass, colorClassName: "text-secondary-foreground", force } }}>
        <Icon name={icon} />
      </PartClasses.Provider>
    </Pressable>
  );
}

/** The button that goes to the previous slide: round, over the start edge, dimmed on the first slide (unless it loops). */
export function CarouselPrevious({ className, style, testID, ...rest }: CarouselPreviousProps) {
  const { strings } = useCarousel("CarouselPrevious");
  const s = useStrings("carousel", strings);
  return <CarouselButton way="previous" label={s("previous")} className={className} style={style} testID={testID} rest={rest} />;
}

/** The button that goes to the next slide: round, over the end edge, dimmed on the last slide (unless it loops). */
export function CarouselNext({ className, style, testID, ...rest }: CarouselNextProps) {
  const { strings } = useCarousel("CarouselNext");
  const s = useStrings("carousel", strings);
  return <CarouselButton way="next" label={s("next")} className={className} style={style} testID={testID} rest={rest} />;
}
