import useEmblaCarousel, { type UseEmblaCarouselType } from "embla-carousel-react";

export { useEmblaCarousel };
export type { UseEmblaCarouselType };
/** Embla's options (`align`, `loop`, `dragFree`, `startIndex`, `slidesToScroll`, …). */
export type EmblaOptionsType = NonNullable<Parameters<typeof useEmblaCarousel>[0]>;
