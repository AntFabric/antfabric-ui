/**
 * `cn()` for the phone: class names joined with clsx, then conflicts resolved by tailwind-merge, the last one winning. Uniwind applies
 * conflicting classes in the order of the compiled stylesheet, not the order of the string, so a part's `className` override wins only
 * once tailwind-merge has dropped the class it replaces (`reports/spikes/uniwind.md`, point 5).
 *
 * tailwind-merge is extended with the names `@antfabric/ui-core/theme.css` registers (`twMergeConfig`), as on the web, so `text-body` (a size)
 * and `text-primary-foreground` (a colour) are not taken as one group. This file is the only place in the phone kit that imports clsx and
 * tailwind-merge.
 */

import { twMergeConfig, type NativeTokens } from "@antfabric/ui-core";
import type { ViewStyle } from "react-native";
import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// `text-size` is the one class group the vocabulary adds (a type role's size without its line height).
const merge = extendTailwindMerge<"text-size">(twMergeConfig);

export function cn(...inputs: ClassValue[]): string {
  return merge(clsx(inputs));
}

export type { ClassValue };

/**
 * Classes a spec writes for the DOM that a React Native view or text already is, or that only a browser draws (`inline-block`, and a figure's
 * `em`-relative affix and line, `text-size-affix`, `mx-affix`, `leading-figure`: MetricValue's phone writes them in points). The phone drops them, so a
 * part draws what it drew in 1.2 and nothing a view would restate: a `<button>`'s reset (`flex box-border min-w-0 relative appearance-none
 * border-solid m-0 p-0`, the inherited type), a text's (`block wrap-anywhere`), a fill's empty edge (`border-0`, and `border-transparent`
 * beside it), every shadow (`shadow-*`: the phone draws the token's through `shadowStyle`), `isolate` (a view has no stacking context to open), and the pointer and motion only a browser has (`cursor-*`, `select-*`, `transition-*`, `duration-*`, `ease-*`, `animate-*`: the phone's entrance is `Enter`). A part that must
 * restate one on the phone says it under `mobile:` (`mobile:flex-col`), which is not dropped.
 */
const DOM_ONLY = new Set(["flex", "flex-col", "box-border", "min-w-0", "relative", "appearance-none", "border-solid", "m-0", "p-0", "[font-style:inherit]", "leading-[inherit]", "[text-align:inherit]", "no-underline", "block", "inline-block", "wrap-anywhere", "border-0", "isolate", "[box-shadow:none]", "text-size-affix", "mx-affix", "leading-figure"]);
const DOM_ONLY_FAMILY = /^(?:cursor-|select-|transition|duration-|ease-|enter-|animate-|shadow-|scrollbar-|inset-rule-)/;

/** A class list as the phone applies it: `cn()`, then the classes in `DOM_ONLY` left out. */
export function nativeClasses(...inputs: ClassValue[]): string {
  const list = cn(...inputs).split(" ").filter(Boolean);
  const edgeless = list.includes("border-0");
  return list.filter((c) => !DOM_ONLY.has(c) && !DOM_ONLY_FAMILY.test(utility(c)) && !(edgeless && c === "border-transparent")).join(" ");
}

/**
 * A text's classes as the phone draws them: `nativeClasses`, without what a React Native `Text` says another way. The web's one line
 * (`whitespace-nowrap`: a `Text` takes `numberOfLines`), its line height of one (`leading-none`: a `Text`'s line is its type role's unless the part
 * sets one) and its tracking reset (`tracking-normal`: a `Text` inside a `Text` inherits its parent's tracking, as 1.2 drew it).
 */
export function nativeText(...inputs: ClassValue[]): string {
  return nativeClasses(...inputs).split(" ").filter((c) => c && c !== "whitespace-nowrap" && c !== "leading-none" && c !== "tracking-normal").join(" ");
}

/**
 * Classes of a web field's spec the phone does not draw: a fixed height (the phone's is a floor, `mobile:min-h-control-input`, so Dynamic Type
 * can grow it), the restated zero padding and start alignment, the inset ring (the phone's focus is the edge), one-line truncation (a `Text`'s
 * `numberOfLines`) and the states a phone has no way to match (hover, the ARIA and Radix data attributes, `enabled:`). The shadow is
 * `shadowStyle`'s (`nativeClasses` leaves every `shadow-*` out).
 */
const WEB_UTILITY = /^(?:h-|py-0$|text-start$|truncate$|inset-ring)/;
const WEB_VARIANT = /(?:^|:)(?:hover|enabled|aria-[^:]+|in-[^:]+|not-[^:]+|data-[^:]+):/;

/** A web part's classes without the states a phone has no way to match (`WEB_VARIANT`): its sizes stay. */
export const phoneVariants = (classes: string): string => classes.split(" ").filter((c) => c && !WEB_VARIANT.test(c)).join(" ");

/** A web field's classes as the phone's trigger draws them: `WEB_UTILITY` and `WEB_VARIANT` classes left out. */
export const phoneField = (classes: string): string => phoneVariants(classes).split(" ").filter((c) => c && !WEB_UTILITY.test(utility(c))).join(" ");

/** A class's utility without its variants (`active:text-primary-foreground` -> `text-primary-foreground`). */
function utility(c: string): string {
  let depth = 0;
  let at = -1;
  for (let i = 0; i < c.length; i++) {
    if (c[i] === "[") depth++;
    else if (c[i] === "]") depth--;
    else if (c[i] === ":" && depth === 0) at = i;
  }
  return c.slice(at + 1);
}
const TYPE = /^(?:text-|font-|tracking-|leading-|italic$|not-italic$|underline$|line-through$|uppercase$|lowercase$|capitalize$|normal-case$|truncate$|whitespace-|break-|\[(?:font|text|letter|line)-)/;

/**
 * A part's classes split between the view and its text. React Native has no inherited type: a web part that sets its label's colour, size
 * and weight on itself (a Button's root) hands those classes to the `Text` inside it on the phone, and keeps the rest.
 */
export function splitType(classes: string): { view: string; text: string } {
  const view: string[] = [];
  const text: string[] = [];
  for (const c of classes.split(" ").filter(Boolean)) (TYPE.test(utility(c)) ? text : view).push(c);
  return { view: view.join(" "), text: text.join(" ") };
}

/** The names of the theme's shadows: the `shadow-*` roles of the web's vocabulary. */
export type ShadowRole = keyof NativeTokens["elevation"]["shadow"];

/** One layer of a stack: a theme shadow by name, or the hairline ring (`inset 0 0 0 <hairline> <colour>`) a focused field draws over its edge. */
export type ShadowLayer = ShadowRole | { ring: string };

/**
 * The phone's one way to draw a shadow: the token's, as a style. Uniwind 1.14 writes a shadow class's `px` inside `rgba()`, so a device draws
 * none from `shadow-*` (and `nativeClasses` leaves every one out); `shadowStyle(t, "menu")` passes the resolved value through
 * React Native's `boxShadow`. A list is a stack, first layer on top (`["hairline", "focus"]`, `[{ ring: t.color.border.selected }, "hairline"]`).
 * `"none"`, an empty list or no role is no style.
 */
export function shadowStyle(t: Pick<NativeTokens, "elevation" | "border">, role: ShadowLayer | readonly ShadowLayer[] | "none" | undefined): ViewStyle | undefined {
  const layers = (role === undefined || role === "none" ? [] : Array.isArray(role) ? role : [role]) as readonly ShadowLayer[];
  const drawn = layers.filter((l) => l !== "none").map((l) => (typeof l === "string" ? t.elevation.shadow[l] : `inset 0 0 0 ${t.border.width.hairline}px ${l.ring}`));
  return drawn.length ? { boxShadow: drawn.join(", ") } : undefined;
}
