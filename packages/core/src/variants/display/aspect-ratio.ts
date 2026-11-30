import type { VariantSpec } from "../../variants";

/**
 * AspectRatio: a box that keeps a width-to-height ratio (`ratio`, set as a style: it is the app's number, not a class) and fills the width it is given.
 * What it holds fills it. The web's wrapper that holds the ratio (Radix's) names no part.
 */
export const aspectRatioSpec = {
  slots: {
    "aspect-ratio": "block box-border min-w-0 w-full",
  },
  variants: {},
  defaultVariants: {},
} as const satisfies VariantSpec;
