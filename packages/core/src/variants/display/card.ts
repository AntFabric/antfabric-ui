import type { VariantSpec } from "../../variants";

/**
 * Card: a surface for one thing (a project, a task, a note from Fabric), and its standard parts.
 *
 * - `card`: the surface. The frame, the fill, the hairline, an 8px gap between its children and the inset (`pad`): the card never styles what
 *   it holds. The corners step down as cards nest (`radius`, Surface's role names: panel 16, rail 14, card 12) and `shadow` picks the elevation by the ground. `tone`
 *   brand is a coral note, recessed a box on white. `interactive` makes the whole card open something: it fills on hover (the brand tint one
 *   step deeper) and nothing moves; its keyboard focus rings the whole card, replacing the shadow. The phone's idiom: one radius, flat, a 12pt
 *   inset, clipped to the radius, and a 0.99 scale under the finger (all `mobile:`; `radius` and `shadow` do not apply there).
 * - `card-placeholder`: what a bare string child is drawn as (a box at least 64 tall, in body-small type). On the phone a `Text` inherits
 *   nothing, so it carries its own ink and weight.
 * - `card-accent`: the phone's 3pt leading colour rail (`accent`); the web draws none. The rail takes 3pt of the inset (`paddingStart`, written by
 *   the phone's kit: React Native Web draws the logical `ps-*` class differently from the `paddingStart` style, which 1.2 used).
 * - `card-header`, `card-title`, `card-description`, `card-action`, `card-content`, `card-footer`: the standard parts. They add no inset of
 *   their own (the card has it), so a card composed from parts looks as the same card holding raw content. The header stacks its title and
 *   description, with the action at its trailing edge; the title is a title-size semibold line, the description a muted caption; the content
 *   keeps the card's 8px gap; the footer is a row. Chosen from existing tokens: `text-title` / `text-foreground-strong` (a card's heading in
 *   1.2's examples), `text-caption` / `text-muted-foreground` (their meta line).
 *
 * - `card-target`: the stretched press target of an interactive card on the web (a `<button>` or `<a>` under the content, below it in the card's
 *   own stacking context, which `isolate` opens), so a link, button or field the product nests stays its own control and the card's text can be
 *   selected. The keyboard focus on it rings the whole card (`has-[:focus-visible]`; `focus-visible:` is the forced state a catalogue or a check draws, and a focusable card root), replacing the shadow.
 */
export const cardSpec = {
  slots: {
    card:
      "flex flex-col box-border min-w-0 relative gap-2 bg-card text-foreground border border-solid border-border font-sans transition-surface " +
      "mobile:min-w-0 mobile:overflow-hidden mobile:rounded-panel mobile:p-3 mobile:active:scale-99",
    "card-placeholder": "block box-border m-0 min-w-0 wrap-anywhere min-h-16 self-stretch text-body-sm mobile:text-foreground mobile:font-normal",
    "card-accent": "absolute top-0 bottom-0 start-0 w-0.75",
    "card-header": "flex flex-col box-border min-w-0 gap-0.5",
    "card-title": "block box-border m-0 min-w-0 wrap-anywhere font-sans text-title font-semibold text-foreground-strong",
    "card-description": "block box-border m-0 min-w-0 wrap-anywhere font-sans text-caption text-muted-foreground",
    "card-action": "flex flex-row items-center box-border min-w-0 shrink-0 gap-1.5",
    "card-content": "flex flex-col box-border min-w-0 gap-2",
    "card-footer": "flex flex-row items-center box-border min-w-0 gap-2",
    "card-target":
      "flex flex-col box-border min-w-0 absolute inset-0 -z-1 appearance-none border-0 border-solid border-transparent [background:none] m-0 p-0 [font-family:inherit] [font-size:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] [color:inherit] [text-align:inherit] no-underline cursor-pointer rounded-[inherit]",
  },
  variants: {
    radius: {
      panel: { card: "rounded-panel" },
      rail: { card: "rounded-rail" },
      card: { card: "rounded-card" },
    },
    shadow: {
      none: { card: "[box-shadow:none]" },
      hairline: { card: "shadow-hairline" },
      card: { card: "shadow-card" },
      raise: { card: "shadow-raise" },
      float: { card: "shadow-float" },
    },
    tone: {
      card: {},
      brand: { card: "bg-primary-soft border-primary-soft-hover text-primary-soft-foreground", "card-placeholder": "mobile:text-primary-soft-foreground" },
      recessed: { card: "bg-recessed" },
    },
    pad: {
      default: { card: "p-4" },
      none: { card: "p-0 mobile:p-0" },
    },
    interactive: {
      true: { card: "cursor-pointer isolate focus-visible:shadow-focus has-[:focus-visible]:shadow-focus" },
      false: {},
    },
    accent: {
      none: {},
      brand: { "card-accent": "bg-primary" },
      success: { "card-accent": "bg-success" },
      warning: { "card-accent": "bg-warning" },
      danger: { "card-accent": "bg-destructive-text" },
      info: { "card-accent": "bg-info" },
    },
  },
  compoundVariants: [
    // Hover fills an interactive card; a brand card hovers to its own deeper tint, since it is already soft-filled.
    { when: { interactive: true, tone: ["card", "recessed"] }, class: { card: "hover:bg-accent" } },
    { when: { interactive: true, tone: "brand" }, class: { card: "hover:bg-primary-soft-hover" } },
  ],
  defaultVariants: { radius: "panel", shadow: "hairline", tone: "card", pad: "default", accent: "none" },
} as const satisfies VariantSpec;
