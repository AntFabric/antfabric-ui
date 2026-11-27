import type { VariantSpec } from "../../variants";

/**
 * Alert (replaces InlineBanner): a notice inside a pane that stays as long as it is true.
 *
 * - `alert`: the root. A row with a 13 by 15 inset and a 12px gap, the card radius, a hairline rim and the `variant`'s fill (neutral is the white
 *   card, brand the soft coral, warning and danger their soft fills; a warning's and a danger's rim is its ink at 24%, a `color-mix` no class can
 *   say, so the web kit writes it). It fades in when it appears (`enter-fade`) and, `dismissed`, out (`opacity-clear`, `transition-dismiss`),
 *   inert. The phone's is a strip: aligned to the top, a 12 by 8 inset, no rim, a sunken neutral fill (`mobile:`); its 8pt radius is the kit's
 *   (1.2's literal, in the allowance).
 * - `alert-icon`: the glyph before the words (`icon`), in the variant's ink; the phone's is a step larger and sits 2pt down against the first
 *   line (the kit's, through the icon's style: a class cannot move a glyph).
 * - `alert-body`: the column of the title over the description, taking the room. It is a part of its own because the action sits beside it on
 *   the web and under it on the phone.
 * - `alert-title`, `alert-description`: the bold first line (body-small bold) and the words (caption at 1.5 on the web, body-small on the phone), in
 *   the variant's ink. `leading-4.5` is 1.2's unitless 1.5 on 12px type (18px); the phone's body-small line is `mobile:leading-5` (20, the token's: the unconditional class would otherwise win over `mobile:text-body-sm`). The phone's `Text` inherits nothing, so each says its face and weight.
 * - `alert-action`: the one action (the kit's small Button), kept from shrinking; the phone lays it under the description, 6pt down.
 *
 * MISSING_COMPONENTS section 8 ("text size and padding differ from the sidebar notice") names no design value to match, so nothing here changes
 * a size: the look is 1.2's.
 */
export const alertSpec = {
  slots: {
    alert:
      "flex flex-row items-center self-stretch box-border min-w-0 relative gap-3 px-3.75 py-3.25 rounded-card border border-solid font-sans transition-dismiss " +
      "mobile:items-start mobile:gap-2 mobile:px-3 mobile:py-2 mobile:border-0",
    "alert-icon": "block shrink-0 size-icon-default mobile:size-icon-md",
    "alert-body": "flex flex-col box-border min-w-0 flex-1 gap-0.5",
    "alert-title": "block box-border m-0 min-w-0 wrap-anywhere text-body-sm font-bold mobile:font-sans",
    "alert-description": "block box-border m-0 min-w-0 wrap-anywhere text-size-caption leading-4.5 mobile:text-body-sm mobile:leading-5 mobile:font-sans mobile:font-normal",
    "alert-action": "shrink-0 mobile:mt-1.5",
  },
  variants: {
    variant: {
      neutral: { alert: "bg-card border-border mobile:bg-muted", "alert-icon": "text-foreground-faint", "alert-title": "text-foreground-strong", "alert-description": "text-muted-foreground" },
      brand: {
        alert: "bg-primary-soft border-primary-soft-hover",
        "alert-icon": "text-primary",
        "alert-title": "text-primary-soft-foreground",
        "alert-description": "text-primary-soft-foreground",
      },
      warning: { alert: "bg-warning-soft", "alert-icon": "text-warning", "alert-title": "text-warning", "alert-description": "text-foreground" },
      danger: { alert: "bg-destructive-soft", "alert-icon": "text-destructive-text", "alert-title": "text-destructive-text", "alert-description": "text-foreground" },
    },
    dismissed: {
      true: { alert: "opacity-clear pointer-events-none" },
      false: { alert: "enter-fade" },
    },
  },
  defaultVariants: { variant: "neutral", dismissed: false },
} as const satisfies VariantSpec;
