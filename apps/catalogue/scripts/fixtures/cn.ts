/**
 * The fixtures' `cn()`: tailwind-merge extended with the fixture entry's theme keys, so a part's `className` replaces the kit's class in the same
 * group (`bg-[#010203]` drops `bg-brand`, `rounded-[7px]` drops `rounded-pill`, `text-caption` (a size) does not fight `text-on-brand` (a colour)).
 * The plan's `cn()` lives in each kit's `lib/utils.ts`, extended from the generated `@theme` table; this one is the fixtures' stand-in.
 */
import { extendTailwindMerge } from "tailwind-merge";

const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      color: ["brand", "brand-hover", "brand-pressed", "brand-soft", "brand-soft-hover", "card", "hover", "selected", "inverse", "danger", "danger-hover", "on-brand", "on-brand-soft", "on-inverse", "on-danger", "strong", "body", "border-muted"],
      spacing: ["control-xs", "control-md", "control-xl", "3xs", "2xs", "xs", "md", "lg", "xl", "btn-icon-sm", "btn-icon-md", "btn-icon-lg"],
      radius: ["pill"],
      text: ["btn-sm", "btn-md", "btn-lg", "caption"],
      shadow: ["focus"],
      leading: ["tight"],
      tracking: ["hint"],
    },
    classGroups: {
      opacity: [{ opacity: ["disabled", "secondary"] }],
      "border-w": [{ border: ["hairline"] }],
    },
  },
});

export const cn = (...parts: (string | false | null | undefined)[]) => twMerge(parts.filter(Boolean).join(" "));
/** No merge: the classes joined as written, so a part's `className` wins or loses by where Tailwind sorted the utility. The probe's failing case. */
export const join = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(" ");
