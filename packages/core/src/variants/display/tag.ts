import type { VariantSpec } from "../../variants";

/**
 * Tag: a small square-cornered label for metadata, a status, a priority, a kind. The corner is the meaning: pills are actions and counts, a 5px tag
 * is a fact about the row it sits in, so it never reads as clickable (no press, no hover, not focusable). A pattern on its own spec, not a Badge
 * variant: Badge is a pill that counts, a Tag holds words, a tone and an icon.
 *
 * - `tag`: the root, a `<span>` that names nothing (its words are read as part of the row's text). `tone` is one colour family per theme (`bg-tag-*`
 *   with its ink). Its padding is 2 x 8 everywhere; on the phone `md` is 4 x 8 to sit in a 44pt row and `sm` keeps the 2 x 8 (`mobile:py-1`). The
 *   outline is a hairline in `transparent`: invisible until forced colours drop the fill, then it keeps the tag's shape (`-outline-offset-1`, inside the box).
 * - `tag-icon`: an `<Icon>` child, 12px, before the words.
 * - `tag-dot`: the colour marker (`color`, an identity colour: the one palette that names a person's or thing's colour). The words still say the
 *   meaning; the dot is never the only mark. New in 2.0 (MISSING_COMPONENTS: "a colour from the identity or label palette").
 */
export const tagSpec = {
  slots: {
    tag:
      "flex flex-row items-center self-start box-border min-w-0 max-w-full py-0.5 px-2 gap-1 whitespace-nowrap [user-select:none] outline outline-transparent -outline-offset-1 " +
      "rounded-tag font-sans text-caption font-semibold transition-tint",
    "tag-icon": "block shrink-0 size-icon-sm",
    "tag-dot": "block shrink-0 size-dot-sm rounded-circle",
  },
  variants: {
    tone: {
      neutral: { tag: "bg-tag-neutral text-tag-neutral-foreground" },
      brand: { tag: "bg-tag-brand text-tag-brand-foreground" },
      success: { tag: "bg-tag-success text-tag-success-foreground" },
      warning: { tag: "bg-tag-warning text-tag-warning-foreground" },
      danger: { tag: "bg-tag-danger text-tag-danger-foreground" },
      info: { tag: "bg-tag-info text-tag-info-foreground" },
    },
    size: {
      sm: {},
      md: { tag: "mobile:py-1" },
    },
    color: {
      ink: { "tag-dot": "bg-identity-ink" },
      indigo: { "tag-dot": "bg-identity-indigo" },
      green: { "tag-dot": "bg-identity-green" },
      ochre: { "tag-dot": "bg-identity-ochre" },
      red: { "tag-dot": "bg-identity-red" },
      agent: { "tag-dot": "bg-identity-agent" },
    },
  },
  defaultVariants: { tone: "neutral", size: "md" },
} as const satisfies VariantSpec;
