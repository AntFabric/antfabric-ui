/**
 * 1.2's React recipe reader (`packages/react/src/lib/recipe.ts` until 2.0 removed it), for the 1.2 Button fixture only: a recipe as inline
 * styles, one `CSSProperties` per part, over the token variables. Kept as 1.2 had it but for what the fixture does not use: a theme's
 * recipe overrides (the proofs draw under `antfabric`, which had none) and the `styles` prop.
 *
 *   const r = useRecipe(button, { variants: { variant, size }, state: { hover: ui.hovered, pressed: ui.pressed, focus: ui.focused, disabled: ui.disabled } });
 *   <button style={css(pressable, partStyle(r, "root", inline), style)}>
 */
import type { CSSProperties } from "react";
import { useDirection } from "@antfabric/ui-core";
import { usePlatform } from "../../../../../packages/react/src/platform";
import { t } from "../../../../../packages/react/src/tokens";
import { mirror } from "../../../../../packages/react/src/lib/style";
import { mergeLayers, recipeLayers, tokenOf, type Recipe, type RecipeContext, type StyleKey, type StyleValue, type TokenStyle } from "./recipe";

/** The CSS property (or properties) each vocabulary key writes. `placeholder` has none; `ring`, `halo` and `shadow` are one `boxShadow`, worked out in `toCss`. */
const CSS: Record<StyleKey, readonly (keyof CSSProperties)[]> = {
  bg: ["background"],
  fg: ["color"],
  width: ["width"],
  height: ["height"],
  minWidth: ["minWidth"],
  maxWidth: ["maxWidth"],
  minHeight: ["minHeight"],
  maxHeight: ["maxHeight"],
  square: ["width", "height"],
  padding: ["padding"],
  paddingX: ["paddingInline"],
  paddingY: ["paddingBlock"],
  paddingTop: ["paddingTop"],
  paddingRight: ["paddingRight"],
  paddingBottom: ["paddingBottom"],
  paddingLeft: ["paddingLeft"],
  margin: ["margin"],
  marginX: ["marginInline"],
  marginY: ["marginBlock"],
  marginTop: ["marginTop"],
  marginRight: ["marginRight"],
  marginBottom: ["marginBottom"],
  marginLeft: ["marginLeft"],
  top: ["top"],
  right: ["right"],
  bottom: ["bottom"],
  left: ["left"],
  inset: ["inset"],
  zIndex: ["zIndex"],
  gap: ["gap"],
  radius: ["borderRadius"],
  radiusTop: ["borderTopLeftRadius", "borderTopRightRadius"],
  radiusBottom: ["borderBottomLeftRadius", "borderBottomRightRadius"],
  radiusTopLeft: ["borderTopLeftRadius"],
  radiusTopRight: ["borderTopRightRadius"],
  radiusBottomRight: ["borderBottomRightRadius"],
  radiusBottomLeft: ["borderBottomLeftRadius"],
  font: ["fontFamily"],
  weight: ["fontWeight"],
  size: ["fontSize"],
  line: ["lineHeight"],
  tracking: ["letterSpacing"],
  shadow: ["boxShadow"],
  ring: ["boxShadow"],
  halo: ["boxShadow"],
  borderWidth: ["borderStyle", "borderWidth"],
  borderColor: ["borderColor"],
  borderTopWidth: ["borderTopStyle", "borderTopWidth"],
  borderRightWidth: ["borderRightStyle", "borderRightWidth"],
  borderBottomWidth: ["borderBottomStyle", "borderBottomWidth"],
  borderLeftWidth: ["borderLeftStyle", "borderLeftWidth"],
  borderTopColor: ["borderTopColor"],
  borderRightColor: ["borderRightColor"],
  borderBottomColor: ["borderBottomColor"],
  borderLeftColor: ["borderLeftColor"],
  outlineWidth: ["outlineStyle", "outlineWidth"],
  outlineColor: ["outlineColor"],
  outlineOffset: ["outlineOffset"],
  opacity: ["opacity"],
  placeholder: [],
};

/** A token reference as the kit's variable (`"$color.text.body"` → `var(--af-color-text-body)`). */
function tokenVar(path: string): string {
  let at: unknown = t;
  for (const key of path.split(".")) at = (at as Record<string, unknown> | undefined)?.[key];
  if (typeof at !== "string") throw new Error(`recipe: no token ${path}`);
  return at;
}

const valueOf = (key: StyleKey, v: StyleValue): string | undefined => {
  const path = tokenOf(v);
  if (path) return key === "ring" ? `inset 0 0 0 ${t.border.width.hairline} ${tokenVar(path)}` : tokenVar(path);
  return v === "none" ? undefined : v;
};

/** Shorthand before longhand, as CSS reads it: 0 is a shorthand or an unrelated property, 1 a logical-edge pair, 2 one edge or corner. */
const rankOf = (prop: string): 0 | 1 | 2 => {
  if (/^(?:padding|margin)(?:Inline|Block)$/.test(prop)) return 1;
  if (
    /^(?:padding|margin|border)(?:Top|Right|Bottom|Left)/.test(prop) ||
    /^(?:padding|margin)(?:Inline|Block)(?:Start|End)$/.test(prop) ||
    /^border(?:Top|Bottom)(?:Left|Right)Radius$/.test(prop) ||
    /^(?:top|right|bottom|left)$/.test(prop)
  )
    return 2;
  return 0;
};

/** One merged style as CSS, keys in the order the layers first wrote them, shorthands before the longhands that refine them. */
function toCss(style: TokenStyle): CSSProperties {
  const out: Record<string, string> = {};
  const both = style.paddingX !== undefined && style.paddingY !== undefined && style.paddingX !== "none" && style.paddingY !== "none";
  let shadowAt = false;
  for (const [key, v] of Object.entries(style) as [StyleKey, StyleValue][]) {
    if (key === "shadow" || key === "ring" || key === "halo") {
      if (!shadowAt) out.boxShadow = "";
      shadowAt = true;
      continue;
    }
    const value = valueOf(key, v);
    if (value === undefined) continue;
    if (both && (key === "paddingX" || key === "paddingY")) {
      if (!("padding" in out)) out.padding = `${valueOf("paddingY", style.paddingY!)} ${valueOf("paddingX", style.paddingX!)}`;
      continue;
    }
    for (const prop of CSS[key]) out[prop] = /Style$/.test(prop) ? "solid" : value;
  }
  if (shadowAt) {
    const stack = (["halo", "ring", "shadow"] as const).flatMap((k) => (style[k] === undefined ? [] : [valueOf(k, style[k]!)])).filter((x): x is string => x !== undefined);
    if (stack.length) out.boxShadow = stack.join(", ");
    else if (style.shadow === "none") out.boxShadow = "none";
    else delete out.boxShadow;
  }
  const entries = Object.entries(out);
  if (entries.some(([k]) => rankOf(k) > 0)) entries.sort((a, b) => rankOf(a[0]) - rankOf(b[0]));
  return Object.fromEntries(entries) as CSSProperties;
}

/** The recipe in a context, as CSS per part (mirrored in a right-to-left tree). */
function recipeStyles<P extends string>(recipe: Recipe<P>, ctx: RecipeContext, dir: "ltr" | "rtl" = "ltr"): Record<P, CSSProperties> {
  const out = {} as Record<P, CSSProperties>;
  for (const part of recipe.parts) {
    const drawn = toCss(mergeLayers(recipeLayers(recipe.styles[part], ctx)));
    out[part] = dir === "rtl" ? mirror(drawn) : drawn;
  }
  return out;
}

/** One part's style: the recipe's, then the kit's own inline styles for the part (falsy ones skipped), what `css(r.part, …inline)` wrote. */
export function partStyle<P extends string>(r: Record<P, CSSProperties>, part: P, ...inline: (CSSProperties | false | null | undefined)[]): CSSProperties {
  return Object.assign({}, r[part], ...inline.filter(Boolean));
}

export interface RecipeInput {
  variants?: RecipeContext["variants"];
  state?: RecipeContext["state"];
}

/** The recipe as CSS per part, in the platform and direction the component is drawn in. */
export function useRecipe<P extends string>(recipe: Recipe<P>, input: RecipeInput = {}): Record<P, CSSProperties> {
  const { platform, os } = usePlatform();
  const dir = useDirection();
  return recipeStyles(recipe, { platform, os, ...input }, dir);
}
