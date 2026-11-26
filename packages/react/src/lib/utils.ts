/**
 * `cn()`: class names joined with clsx, then conflicts resolved by tailwind-merge, the last one winning (`cn("h-control-md", "h-control-lg")`
 * is `"h-control-lg"`). tailwind-merge is extended with the names `@antfabric/ui-core/theme.css` registers (`twMergeConfig`, generated from the
 * 2.0 vocabulary), so it tells `text-body` (a size) from `text-primary` (a colour) and knows `rounded-card` and `shadow-menu`.
 *
 * The web and desktop kit's copy. This file is the only place in the kit that imports clsx and tailwind-merge.
 */

import { twMergeConfig } from "@antfabric/ui-core";
import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// `text-size` is the one class group the vocabulary adds (a type role's size without its line height).
const twMerge = extendTailwindMerge<"text-size">(twMergeConfig);

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export type { ClassValue };
