/**
 * The 1.2 recipe engine, as much of it as the 1.2 Button fixture (`../button-1.2.tsx`) needs to draw: private test code, shipped by no package.
 * 2.0 removed recipes from the kits (components draw from their `defineVariants` specs in `packages/core/src/variants/`); the class
 * pipeline's proofs (`../proofs.tsx`) still compare the 2.0-style fixtures with what 1.2 drew, so 1.2's reader is kept here, unchanged but
 * for what the Button does not use (theme overrides, `styles`, the phone's reader, the recipe checks).
 *
 * How a part's style is worked out, one rule: take `base`; then each variant prop the component passes, in the order the recipe lists them
 * (its value's style, then that value's own `states`); then `states`, in the order listed; then the platform's own entries (`web` /
 * `desktop` / `mobile`, then the OS), each laid out the same way. A later layer's key replaces an earlier one's. `"none"` removes a key.
 */

import type { TokenPath } from "../../../../../packages/core/src/descriptions";
import type { OS, Platform } from "../../../../../packages/core/src/types";

export type TokenRef = `$${TokenPath}`;
export type StyleValue = TokenRef | "transparent" | "none";

/** 1.2's style vocabulary (`legacy-recipe/react.ts` maps each key to CSS). */
export type StyleKey =
  | "bg" | "fg" | "width" | "height" | "minWidth" | "maxWidth" | "minHeight" | "maxHeight" | "square" | "padding" | "paddingX" | "paddingY"
  | "paddingTop" | "paddingRight" | "paddingBottom" | "paddingLeft" | "margin" | "marginX" | "marginY" | "marginTop" | "marginRight"
  | "marginBottom" | "marginLeft" | "top" | "right" | "bottom" | "left" | "inset" | "zIndex" | "gap" | "radius" | "radiusTop" | "radiusBottom"
  | "radiusTopLeft" | "radiusTopRight" | "radiusBottomRight" | "radiusBottomLeft" | "font" | "weight" | "size" | "line" | "tracking" | "shadow"
  | "ring" | "halo" | "borderWidth" | "borderColor" | "borderTopWidth" | "borderRightWidth" | "borderBottomWidth" | "borderLeftWidth"
  | "borderTopColor" | "borderRightColor" | "borderBottomColor" | "borderLeftColor" | "outlineWidth" | "outlineColor" | "outlineOffset"
  | "opacity" | "placeholder";

export type TokenStyle = { [K in StyleKey]?: StyleValue };

export type StateKey = "hover" | "pressed" | "focus" | "disabled" | "on" | "loading" | "invalid" | "readOnly";
export type StateCombo = StateKey | `${StateKey}+${StateKey}`;
export type StateStyles = { [S in StateCombo]?: TokenStyle };
export type VariantStyle = TokenStyle & { states?: StateStyles };

export interface PartLayers {
  base?: TokenStyle;
  variants?: Record<string, Record<string, VariantStyle>>;
  states?: StateStyles;
}

export interface PartRecipe extends PartLayers {
  on?: readonly Platform[];
  platforms?: Partial<Record<Platform | OS, PartLayers>>;
}

export interface Recipe<P extends string = string> {
  parts: readonly P[];
  styles: { [K in P]?: PartRecipe };
  reads?: readonly TokenRef[];
}

export function defineRecipe<const P extends string, const S extends { [K in P]?: PartRecipe }>(recipe: {
  parts: readonly P[];
  styles: S & { [K in Exclude<keyof S, P>]: never };
  reads?: readonly TokenRef[];
}): { parts: readonly P[]; styles: S; reads?: readonly TokenRef[] } {
  return recipe;
}

export interface RecipeContext {
  platform: Platform;
  os: OS;
  variants?: Readonly<Record<string, string | number | boolean | null | undefined>>;
  state?: Readonly<Partial<Record<StateKey, boolean>>>;
}

const isOn = (combo: string, ctx: RecipeContext): boolean => combo.split("+").every((s) => ctx.state?.[s as StateKey] && !(s === "hover" && ctx.platform === "mobile"));

function stateLayers(states: StateStyles | undefined, ctx: RecipeContext, out: TokenStyle[]) {
  for (const [combo, style] of Object.entries(states ?? {})) if (style && isOn(combo, ctx)) out.push(style);
}

function partLayers(layers: PartLayers, ctx: RecipeContext, out: TokenStyle[]) {
  if (layers.base) out.push(layers.base);
  for (const [prop, values] of Object.entries(layers.variants ?? {})) {
    const chosen = ctx.variants?.[prop];
    const entry = chosen === undefined || chosen === null ? undefined : values[String(chosen)];
    if (!entry) continue;
    const { states, ...style } = entry;
    out.push(style);
    stateLayers(states, ctx, out);
  }
  stateLayers(layers.states, ctx, out);
}

/** The styles that apply to a part in a context, in the order they are laid on each other. */
export function recipeLayers(part: PartRecipe | undefined, ctx: RecipeContext): TokenStyle[] {
  const out: TokenStyle[] = [];
  if (!part) return out;
  partLayers(part, ctx, out);
  for (const key of [ctx.platform, ctx.os] as const) {
    const layers = part.platforms?.[key];
    if (layers) partLayers(layers, ctx, out);
  }
  return out;
}

/** The layers laid on each other: later keys replace earlier ones, a key keeps the position it first had. */
export function mergeLayers(layers: readonly TokenStyle[]): TokenStyle {
  const out: Record<string, StyleValue> = {};
  for (const layer of layers) for (const [k, v] of Object.entries(layer)) if (v !== undefined) out[k] = v;
  return out as TokenStyle;
}

/** `"$color.text.body"` → `"color.text.body"`; anything else (`transparent`, `none`) → `null`. */
export const tokenOf = (value: StyleValue): string | null => (value.startsWith("$") ? value.slice(1) : null);
