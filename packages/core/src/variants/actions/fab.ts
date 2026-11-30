import type { VariantSpec } from "../../variants";

/** A native `<button>`'s reset and the pressable's shape (1.2's `pressable`): the box, the inherited type, no edge, the pointer. */
const reset =
  "flex flex-col box-border min-w-0 relative appearance-none border-solid m-0 p-0 [font-family:inherit] text-size-inherit [font-weight:inherit] [font-style:inherit] leading-[inherit] [text-align:inherit] no-underline cursor-pointer " +
  "border-0 border-transparent shrink-0 items-center justify-center rounded-circle";

/**
 * Fab (2.0): a disc that floats over a screen for its one standing action. The web and desktop draw it as one `<button>` (`fab`); the phone draws a frame
 * (`fabPhone`'s `fab`: the size, the press scale, the focus ring, the disabled fade) with the disc inside it (`fab-disc`: the fill, edge and shadow).
 *
 * - `fab`: the button. 40 on the desktop (`size-10`); the fill, ink and edge by `variant`: ink is the inverse surface (the brand and its ink under the pointer),
 *   tint the brand's wash (a deeper wash under the pointer), raised the card with a hairline and the float shadow (the hover wash, the selected wash while
 *   pressed, and the float shadow stays under the focus ring). The motion is `transition-float`.
 * - `fab-disc`: the phone's disc, 56pt, the same three fills (its shadow is a style: `shadowStyle`).
 * - `fab-icon`: the glyph, an `<Icon>` child.
 * (The brand mark drawn in place of the glyph, `src`, is the kit's own `size-8` image: no example draws it, so it names no slot.)
 *
 * Liquid Glass (macOS 26 and iOS 26 draw ink and raised as glass with an ink glyph) is not a prop: the web adds `fabGlass`'s classes, the phone
 * hands the disc to the system's material. Only the tint disc stays tinted, the one prominent action.
 */
export const fabSpec = {
  slots: {
    fab: `${reset} size-10 transition-float focus-visible:shadow-focus disabled:opacity-disabled disabled:cursor-not-allowed`,
    "fab-disc": "flex items-center justify-center size-14 rounded-circle",
    "fab-icon": "block shrink-0 size-icon-default",
  },
  variants: {
    variant: {
      ink: { fab: "bg-inverse text-inverse-foreground hover:bg-primary hover:text-primary-foreground", "fab-disc": "bg-inverse text-inverse-foreground" },
      tint: { fab: "bg-primary-tint text-primary hover:bg-primary-soft-hover", "fab-disc": "bg-primary-tint text-primary" },
      raised: {
        fab: "border border-border bg-card text-muted-foreground shadow-float hover:bg-accent hover:text-foreground-strong active:bg-accent-active focus-visible:shadow-float-focus",
        "fab-disc": "border border-border bg-card text-muted-foreground",
      },
    },
  },
  defaultVariants: { variant: "ink" },
} as const satisfies VariantSpec;

/**
 * Glass on the web and desktop, added over `fabSpec`'s `fab` for ink and raised: the glass fill, no edge colour, the glass shadow, the blur and
 * saturation, and the glass's ink. It keeps its material under the pointer (the hover and pressed fills are the glass again) and swells under a
 * press instead of changing fill; the focus ring stacks on the glass shadow.
 */
const GLASS =
  "border-transparent bg-glass text-foreground-strong shadow-glass backdrop-glass hover:bg-glass hover:text-foreground-strong active:bg-glass active:scale-swell focus-visible:shadow-glass-focus";
export const fabGlass = {
  slots: { fab: "" },
  variants: { variant: { ink: { fab: GLASS }, tint: {}, raised: { fab: GLASS } } },
  defaultVariants: { variant: "ink" },
} as const satisfies VariantSpec;

/**
 * The phone's frame: 56pt, shrinking to 94% while pressed (the disc inside does not move on its own), the focus ring around it and the disabled fade. It
 * draws no fill: the disc does. Under iOS 26's glass the disc's ink is the glass's (`glass`).
 */
export const fabPhone = {
  slots: {
    fab: "size-14 rounded-circle disabled:opacity-disabled active:scale-94",
    "fab-disc": "",
  },
  variants: { glass: { true: { "fab-disc": "text-foreground-strong" }, false: {} } },
  defaultVariants: { glass: false },
} as const satisfies VariantSpec;
