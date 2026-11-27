import { ATTACHMENTS, carouselScene } from "../../samples";
import type { ComponentDocs } from "../../types";

const docs: ComponentDocs = {
  id: "carousel",
  name: "Carousel",
  category: "display",
  level: "organism",
  status: "draft",
  kind: "primitive",
  description:
    "Slides that scroll one at a time, by swipe or drag, the Previous and Next buttons, or the arrow keys: the files of a message in an attachment preview, a product tour, a gallery. Each change of slide is said to screen readers (Slide 2 of 4). The web's is embla; the phone's is a paging list. It is the paging base of a media viewer.",
  props: {},
  parts: {
    root: {
      slot: "carousel",
      element: "div",
      primitive: "embla-carousel-react#useEmblaCarousel",
      required: true,
      description: "The root: a region the carousel's buttons lie over (role region, aria-roledescription carousel). The phone's is a View that holds the paging list.",
      props: {
        children: { type: "node", sample: carouselScene(), description: "A CarouselContent (its CarouselItems), and a CarouselPrevious and a CarouselNext if the buttons are wanted." },
        orientation: { type: "enum", options: ["horizontal", "vertical"], default: "horizontal", description: "horizontal scrolls sideways, with the left and right arrows; vertical scrolls up and down, with the up and down arrows (give the content a height)." },
        opts: {
          type: "object",
          description: "The web passes embla's options through (loop, align, startIndex, dragFree, slidesToScroll). The phone reads startIndex and loop.",
        },
        onSlideChange: { type: "event", args: "index: number", description: "Called with the slide's index (from 0) after the carousel settles on a different one." },
        "aria-label": { type: "string", sample: "Attachments", platforms: ["web", "desktop"], description: "The region's name, which the screen reader reads with 'carousel'. On the phone it is accessibilityLabel." },
        className: { type: "string", description: "Classes over the root, merged over its own." },
      },
    },
    content: {
      slot: "carousel-content",
      element: "div",
      required: true,
      description:
        "The track of slides, a row (a column when vertical) pulled back by the slides' gap so the first slide sits flush with the edge. On the web it sits inside a clip that hides the slides out of view (slot carousel-viewport) and is what embla scrolls; on the phone it is the paging FlatList.",
      props: {
        children: { type: "node", description: "The CarouselItems." },
        className: { type: "string", description: "Classes over the track, merged over its own: a vertical carousel needs its height here." },
        style: { type: "object", description: "Inline style over the classes: the vertical track's height, where a class is not at hand." },
      },
    },
    item: {
      slot: "carousel-item",
      element: "div",
      required: true,
      description: "One slide, as wide as the clip (as tall, vertically), with the gap on its leading side and role group, aria-roledescription slide. Give it a basis (a class) to show more than one at a time on the web; the phone pages one slide at a time.",
      props: {
        children: { type: "node", description: "What the slide holds: an image, a card, a file's preview." },
        className: { type: "string", description: "Classes over the slide, merged over its own." },
      },
    },
    previous: {
      slot: "carousel-previous",
      element: "button",
      description: "Goes to the previous slide: a round secondary-look button with a chevron (slot carousel-icon) over the start edge. It is disabled on the first slide, unless the carousel loops.",
      props: {
        className: { type: "string", description: "Classes over the button, merged over its own." },
      },
    },
    next: {
      slot: "carousel-next",
      element: "button",
      description: "Goes to the next slide: the same button over the end edge. It is disabled on the last slide, unless the carousel loops.",
      props: {
        className: { type: "string", description: "Classes over the button, merged over its own." },
      },
    },
  },
  platforms: {
    web: {
      status: "ready",
      base: "embla-carousel-react 8.6.0 behind primitives/carousel.ts, Tailwind classes over the shared spec (packages/core/src/variants/display/carousel.ts)",
      import: 'import { Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext } from "@antfabric/ui-react"',
      keyboard: [
        { keys: "ArrowLeft / ArrowRight", action: "While focus is inside a horizontal carousel (a button, or a control in a slide): the previous or next slide" },
        { keys: "ArrowUp / ArrowDown", action: "The same in a vertical carousel" },
        { keys: "Enter / Space", action: "On Previous or Next: goes to that slide" },
      ],
    },
    desktop: { status: "ready", base: "The same embla carousel", import: 'import { Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext } from "@antfabric/ui-react"' },
    mobile: {
      status: "ready",
      base: "A paging FlatList (one page per slide) with the same parts drawn from the same spec; opts reads startIndex and loop",
      import: 'import { Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext } from "@antfabric/ui-react-native"',
      gestures: [
        { gesture: "Swipe", action: "Pages to the next or previous slide" },
        { gesture: "Tap Previous / Next", action: "Pages one slide" },
      ],
    },
  },
  a11y: {
    role: "region",
    label: "{aria-label}",
    notes: [
      "The root is a region named 'carousel' (aria-roledescription) and each slide a group named 'slide'.",
      "A change of slide is said through the screen-reader announcer ('Slide 2 of 4'), never a live region of the carousel's own, and not when the carousel first draws.",
      "Previous and Next carry their names and are disabled at either end unless it loops. With reduced motion, a slide change jumps instead of gliding.",
    ],
  },
  examples: [
    { name: "Attachments", description: "The files of a message, one slide each: the paging base of an attachment preview.", props: {}, width: 420 },
    { name: "Vertical", props: { orientation: "vertical", children: carouselScene(ATTACHMENTS, 140, 140) }, width: 280 },
    { name: "Looping", description: "Previous on the first slide goes to the last.", props: { opts: { loop: true } }, width: 420 },
    { name: "Starts on the third", props: { opts: { startIndex: 2 } }, width: 420 },
  ],
  matrix: [{ prop: "orientation", width: 320 }],
  edgeCases: [
    {
      title: "One slide",
      platforms: ["web", "desktop", "mobile"],
      handling: "Both buttons are disabled: there is nowhere to go, and nothing is announced.",
      example: { name: "One slide", props: { children: carouselScene(ATTACHMENTS.slice(0, 1)) }, width: 420 },
    },
  ],
  related: ["aspect-ratio", "tabs", "card"],
};

export default docs;
