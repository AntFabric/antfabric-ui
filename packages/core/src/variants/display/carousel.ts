import type { VariantSpec } from "../../variants";

/**
 * Carousel (new): slides that scroll one at a time, by swipe or drag, the Previous and Next buttons, or the arrow keys. The web's is embla
 * (8.6.0, behind `primitives/carousel.ts`); the phone's is a paging horizontal `FlatList`. The attachment preview in a chat (the paging base
 * of MissingComponents' MediaViewer) is built from it.
 *
 * - `carousel`: the root, a positioned box (`role="region"`, `aria-roledescription="carousel"`) that the buttons lie over.
 * - `carousel-viewport`: the clip around the track (the web's embla viewport; the phone's FlatList clips itself). It names no part of its own.
 * - `carousel-content`: the track of slides, a row (a column when `orientation` is vertical) pulled back by the slides' gap, so the first slide
 *   sits flush with the edge.
 * - `carousel-item`: one slide, as wide as the viewport (as tall, vertically) with the gap on its leading side. The phone pages one slide at a time, so it
 *   has no gap and takes its size from the measured list instead (`mobile:`).
 * - `carousel-previous` / `carousel-next`: the buttons, round, small, over the slides' edges (start and end, or top and bottom), in the secondary
 *   button's look; they dim and stop when there is no slide that way (unless the carousel loops).
 * - `carousel-icon`: the chevron inside a button, a medium icon.
 */
export const carouselSpec = {
  slots: {
    carousel: "relative box-border min-w-0 w-full",
    "carousel-viewport": "overflow-hidden box-border min-w-0",
    "carousel-content": "flex box-border min-w-0",
    "carousel-item": "min-w-0 shrink-0 grow-0 basis-full box-border mobile:basis-auto",
    "carousel-previous":
      "absolute z-10 flex items-center justify-center box-border size-8 p-0 m-0 appearance-none rounded-full border border-solid border-border-muted bg-secondary text-secondary-foreground cursor-pointer " +
      "hover:bg-accent active:bg-accent-active focus-visible:shadow-focus disabled:opacity-disabled mobile:size-10",
    "carousel-next":
      "absolute z-10 flex items-center justify-center box-border size-8 p-0 m-0 appearance-none rounded-full border border-solid border-border-muted bg-secondary text-secondary-foreground cursor-pointer " +
      "hover:bg-accent active:bg-accent-active focus-visible:shadow-focus disabled:opacity-disabled mobile:size-10",
    "carousel-icon": "block shrink-0 size-icon-md mobile:size-icon-default",
  },
  variants: {
    orientation: {
      horizontal: {
        "carousel-content": "flex-row -ms-4 mobile:ms-0",
        "carousel-item": "ps-4 mobile:ps-0",
        "carousel-previous": "start-3 top-1/2 -translate-y-1/2",
        "carousel-next": "end-3 top-1/2 -translate-y-1/2",
      },
      vertical: {
        // The phone's buttons sit in 48pt of room above and below the slides (the root's padding), never over the caption.
        carousel: "mobile:py-12",
        "carousel-content": "flex-col -mt-4 mobile:mt-0",
        "carousel-item": "pt-4 mobile:pt-0",
        "carousel-previous": "top-3 start-1/2 -translate-x-1/2 mobile:top-1",
        "carousel-next": "bottom-3 start-1/2 -translate-x-1/2 mobile:bottom-1",
      },
    },
  },
  defaultVariants: { orientation: "horizontal" },
} as const satisfies VariantSpec;
