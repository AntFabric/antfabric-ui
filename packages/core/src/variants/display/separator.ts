import type { VariantSpec } from "../../variants";

/**
 * Separator (1.2's Divider): a hairline rule, horizontal or vertical, optionally broken by a centred label (its text children).
 *
 * - `separator`: the root, a row (or a column) that lays out the rule and the label, `inset` leaving space around it;
 * - `separator-rule`: the hairline itself. A horizontal rule keeps at least `space.xl` (`min-w-5`), so a long label wraps instead of squeezing
 *   it away; a vertical one is at least an icon tall (`min-h-icon-default`), so it shows in a row with nothing to stretch it;
 * - `separator-label`: the words, centred, in muted caption type.
 *
 * The phone leaves out what a React Native view already is (`flex`, `flex-col`, `min-w-0`: `nativeClasses` in its `lib/utils.ts`), so what it
 * must still say is under `mobile:`: a vertical root's column, and a label that gives way to the rules (`shrink`).
 */
export const separatorSpec = {
  slots: {
    separator: "flex flex-row items-center self-stretch box-border min-w-0 relative gap-3",
    "separator-rule": "flex flex-col box-border min-w-0 relative flex-1 bg-border",
    "separator-label": "block box-border m-0 min-w-0 mobile:shrink wrap-anywhere text-center font-sans text-caption font-medium text-muted-foreground",
  },
  variants: {
    orientation: {
      horizontal: { "separator-rule": "h-px min-w-5" },
      vertical: { separator: "flex-col mobile:flex-col", "separator-rule": "w-px min-h-icon-default" },
    },
    inset: {
      none: {},
      sm: { separator: "m-2" },
      md: { separator: "m-3" },
    },
  },
  defaultVariants: { orientation: "horizontal", inset: "none" },
} as const satisfies VariantSpec;
