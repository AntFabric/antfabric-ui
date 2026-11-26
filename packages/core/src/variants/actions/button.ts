import type { VariantSpec } from "../../variants";

/**
 * Button: the one spec both kits read (`defineVariants(buttonSpec, { merge: cn })`). A slot is named by the `data-slot` it draws.
 *
 * - `button`: the root. The first line is the reset a `<button>` needs (1.2's `pressable`), the second the look; the variants add the fill, ink,
 *   edge, height, padding, gap and label size. The radius, the label weight and the sm / lg heights are roles each theme sets
 *   (`rounded-action`, `font-action`, `h-action-*`: a pill, semibold and xs / xl in AntFabric's look; a rounded rectangle, medium and sm / input
 *   in neutral's), so nothing here knows which theme draws it.
 * - `button-icon`: an `<Icon>` child, sized per button size.
 * - `button-spinner`: the spinner that stands in for the leading icon while `loading`.
 * - `button-shortcut`: a `<Kbd>` child, drawn as a quiet hint in the button's own ink (`opacity-hint`).
 *
 * The label is a plain span the kit wraps around text children (one line, truncated): it names no part.
 * `mobile:` sizes are the phone's (its label is its body size, its icons 20pt): the classes say them once for both kits. On the phone the
 * height is also a floor (`mobile:min-h-action-*`: a label grown by Dynamic Type fits) and a press scales the button to 97%, as 1.2's did.
 */
export const buttonSpec = {
  slots: {
    button:
      "flex flex-row box-border min-w-0 relative appearance-none border-solid m-0 p-0 [font-style:inherit] leading-[inherit] [text-align:inherit] no-underline cursor-pointer " +
      "items-center justify-center self-start font-sans font-action rounded-action transition-control focus-visible:shadow-focus disabled:opacity-disabled disabled:cursor-not-allowed aria-busy:cursor-progress mobile:active:scale-97",
    "button-icon": "block shrink-0",
    "button-spinner": "inline-flex shrink-0 size-icon-md",
    "button-shortcut": "block box-border m-0 min-w-0 wrap-anywhere text-size-caption font-medium opacity-hint ms-0.5 tracking-wide",
  },
  variants: {
    variant: {
      primary: { button: "border-0 border-transparent bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-active" },
      secondary: { button: "border border-border-muted bg-secondary text-secondary-foreground hover:bg-accent active:bg-accent-active" },
      ghost: { button: "border-0 border-transparent bg-transparent text-foreground hover:bg-accent active:bg-accent-active" },
      soft: { button: "border-0 border-transparent bg-primary-soft text-primary-soft-foreground hover:bg-primary-soft-hover active:bg-primary-soft-hover" },
      // Ink turns to the brand on hover and one step deeper while pressed (owner decision, 2026-11-03).
      ink: { button: "border-0 border-transparent bg-inverse text-inverse-foreground hover:bg-inverse-primary-hover hover:text-primary-foreground active:bg-primary-active active:text-primary-foreground" },
      danger: { button: "border-0 border-transparent bg-destructive text-destructive-foreground hover:bg-destructive-hover active:bg-destructive-hover" },
    },
    size: {
      sm: { button: "h-action-sm mobile:min-h-action-sm px-3 gap-1 text-size-caption mobile:text-size-body", "button-icon": "size-icon-sm mobile:size-icon-default" },
      md: { button: "h-action-md mobile:min-h-action-md px-4 gap-1.5 text-size-caption mobile:text-size-body", "button-icon": "size-icon-md mobile:size-icon-default" },
      lg: { button: "h-action-lg mobile:min-h-action-lg px-5 gap-1.5 text-size-body-sm mobile:text-size-body", "button-icon": "size-icon-md mobile:size-icon-default" },
    },
  },
  defaultVariants: { variant: "primary", size: "md" },
} as const satisfies VariantSpec;
