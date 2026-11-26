/**
 * `cn()` for the phone: class names joined with clsx, then conflicts resolved by tailwind-merge, the last one winning. Uniwind applies
 * conflicting classes in the order of the compiled stylesheet, not the order of the string, so a part's `className` override wins only
 * once tailwind-merge has dropped the class it replaces (`reports/spikes/uniwind.md`, point 5).
 *
 * tailwind-merge is extended with the names `@antfabric/ui-core/theme.css` registers (`twMergeConfig`), as on the web, so `text-body` (a size)
 * and `text-primary-foreground` (a colour) are not taken as one group. This file is the only place in the phone kit that imports clsx and
 * tailwind-merge.
 */

import { twMergeConfig } from "@antfabric/ui-core";
import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// `text-size` is the one class group the vocabulary adds (a type role's size without its line height).
const merge = extendTailwindMerge<"text-size">(twMergeConfig);

export function cn(...inputs: ClassValue[]): string {
  return merge(clsx(inputs));
}

export type { ClassValue };
