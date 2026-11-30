import type { VariantSpec } from "../../variants";

/**
 * An icon size's box: a square the glyph centres in (the column a 1.2 icon button was), drawn as a circle and never shrinking. It has no words, so the
 * type is the inherited one (what 1.2's reset wrote), and a words size, not the base, carries the font. `mobile:scale-100` is the phone's resting
 * scale, which the press eases to 92%.
 */
const iconBox = "flex-col shrink-0 rounded-circle transition-press [font-family:inherit] [font-size:inherit] [font-weight:inherit] mobile:scale-100 mobile:active:scale-92";
const WORDS = "self-start font-sans font-action";

/**
 * The corner an icon button's `<Badge>` child sits in (a count or a dot over the button's top end), the one place that offset is written: the
 * Badge is the button's child, so its position is a class the parent hands it (`<Badge className={buttonBadgeClass} />`), as a
 * `button-badge` slot would be. Composer, MessageActions, MobileHeader, TitleBar, WebTopBar and the docs' icon-button scene read it.
 */
export const buttonBadgeClass = "absolute -top-0.5 -right-1";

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
 * - `icon`, `icon-sm` and `icon-lg` (1.2's IconButton, shadcn's standard icon sizes) are a square with one glyph, drawn as a circle: `icon` and
 *   `icon-sm` hold IconButton's md and sm exactly (`control-icon`, `control-icon-sm`: 32 / 24 on the web, 28 / 24 on the desktop, 40 / 32 on the
 *   phone); `icon-lg` is new, the large button's height square (`action-lg`). On a touch screen the box grows to the phone's (`pointer-coarse:`),
 *   a ghost's ink is the quiet one (muted, strong under the pointer), and a button that is `aria-pressed` is the toggled-on coral wash.
 *
 * The label is a plain span the kit wraps around text children (one line, truncated): it names no part.
 * `mobile:` sizes are the phone's (its label is its body size, its icons 20pt): the classes say them once for both kits. On the phone the
 * height is also a floor (`mobile:min-h-action-*`: a label grown by Dynamic Type fits) and a press scales the button to 97%, as 1.2's did.
 */
export const buttonSpec = {
  slots: {
    button:
      "flex flex-row box-border min-w-0 relative appearance-none border-solid m-0 p-0 [font-style:inherit] leading-[inherit] [text-align:inherit] no-underline cursor-pointer " +
      "items-center justify-center rounded-action transition-control focus-visible:shadow-focus disabled:opacity-disabled disabled:cursor-not-allowed aria-busy:cursor-progress mobile:active:scale-97",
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
      destructive: { button: "border-0 border-transparent bg-destructive text-destructive-foreground hover:bg-destructive-hover active:bg-destructive-hover" },
    },
    size: {
      sm: { button: `${WORDS} h-action-sm mobile:min-h-action-sm px-3 gap-1 text-size-caption mobile:text-size-body`, "button-icon": "size-icon-sm mobile:size-icon-default" },
      md: { button: `${WORDS} h-action-md mobile:min-h-action-md px-4 gap-1.5 text-size-caption mobile:text-size-body`, "button-icon": "size-icon-md mobile:size-icon-default" },
      lg: { button: `${WORDS} h-action-lg mobile:min-h-action-lg px-5 gap-1.5 text-size-body-sm mobile:text-size-body`, "button-icon": "size-icon-md mobile:size-icon-default" },
      icon: { button: `size-control-icon pointer-coarse:size-10 ${iconBox}`, "button-icon": "size-icon-default" },
      "icon-sm": { button: `size-control-icon-sm pointer-coarse:size-8 ${iconBox}`, "button-icon": "size-icon-md" },
      "icon-lg": { button: `size-action-lg pointer-coarse:size-14 ${iconBox}`, "button-icon": "size-icon-lg" },
    },
  },
  compoundVariants: [
    // 1.2's icon button: a ghost (and an outline) is muted ink that strengthens under the pointer; a Button's ghost is the body ink.
    { when: { variant: ["ghost", "secondary"], size: ["icon", "icon-sm", "icon-lg"] }, class: { button: "text-muted-foreground hover:text-foreground-strong" } },
    // Toggled on (`aria-pressed`), or opening something that is open (`aria-expanded`: a menu button): the coral wash, deepening under the pointer,
    // and the grey wash while pressed.
    {
      when: { size: ["icon", "icon-sm", "icon-lg"] },
      class: {
        button:
          "aria-pressed:bg-primary-soft aria-pressed:text-primary hover:aria-pressed:bg-primary-soft-hover hover:aria-pressed:text-primary active:aria-pressed:bg-accent-active " +
          "aria-expanded:bg-primary-soft aria-expanded:text-primary hover:aria-expanded:bg-primary-soft-hover hover:aria-expanded:text-primary active:aria-expanded:bg-accent-active",
      },
    },
  ],
  defaultVariants: { variant: "primary", size: "md" },
} as const satisfies VariantSpec;

/**
 * An icon size as the phone draws it, added to `buttonSpec`'s `button` slot (the phone's `nativeClasses` merges it over, so a class here replaces the
 * web's of the same variant). A phone icon button has no hover and its press only scales it: the fill under the finger is the resting one (1.2's
 * `@mobile` layers). A toggled-on one (`on`: the phone has no `aria-pressed:`) is the coral wash, and stays it while pressed.
 */
export const buttonPhone = {
  slots: { button: "" },
  variants: {
    variant: { primary: {}, secondary: {}, ghost: {}, soft: {}, ink: {}, destructive: {} },
    on: {
      true: { button: "bg-primary-soft text-primary active:bg-primary-soft" },
      false: {},
    },
  },
  compoundVariants: [
    { when: { variant: "ghost", on: false }, class: { button: "active:bg-transparent" } },
    { when: { variant: "secondary", on: false }, class: { button: "active:bg-secondary" } },
    { when: { variant: "primary", on: false }, class: { button: "active:bg-primary" } },
  ],
  defaultVariants: { variant: "primary", on: false },
} as const satisfies VariantSpec;
