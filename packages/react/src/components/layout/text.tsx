import type { ComponentProps, CSSProperties, ReactNode } from "react";
import { defineVariants, textSpec } from "@antfabric/ui-core";
import { Slot } from "../../primitives/slot";
import { cn } from "../../lib/utils";

export type TextVariant = "micro" | "caption" | "body-sm" | "body" | "title" | "lead" | "h3" | "h2" | "h1" | "display";
export type TextTone = "default" | "strong" | "subtle" | "faint" | "muted" | "brand" | "danger" | "success" | "warning" | "info" | "link";
export type TextWeight = "normal" | "medium" | "semibold" | "bold";
export type TextAlign = "start" | "center" | "end";
export type TextLines = "1" | "2" | "3" | "4" | "5" | "6";

const text = defineVariants(textSpec, { merge: cn });

export interface TextProps extends ComponentProps<"span"> {
  /** The words. */
  children?: ReactNode;
  /** The type role: its size and line height. */
  variant?: TextVariant;
  /** The ink, a text colour role of the theme. */
  tone?: TextTone;
  /** The weight. */
  weight?: TextWeight;
  /** Where the words sit in the line. */
  align?: TextAlign;
  /** One line, cut with an ellipsis. */
  truncate?: boolean;
  /** At most this many lines, the last cut with an ellipsis. */
  lines?: TextLines;
  /** The monospace face, for code, ids and paths. */
  mono?: boolean;
  /** Capitals with the caps role's letter spacing: a section label ("PINNED"). The words stay as written, so a screen reader reads them as words. */
  caps?: boolean;
  /** Draws the type on its one child instead of a `<span>`: an `<h2>`, a `<p>`, a `<label>`. */
  asChild?: boolean;
  /** Classes over the text, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/**
 * Words in a type role, an ink and a weight. The element is a `<span>`; use `asChild` for the one it should be
 * (`<Text asChild variant="h2"><h2>…</h2></Text>`).
 */
export function Text({ variant = "body", tone = "default", weight = "normal", align = "start", truncate, lines, mono, caps, asChild = false, className, children, ...props }: TextProps) {
  const Comp = asChild ? Slot.Root : "span";
  return (
    <Comp data-slot="text" className={cn(text({ variant, tone, weight, align, lines, truncate: truncate ?? false, mono: mono ?? false, caps: caps ?? false }).text, className)} {...props}>
      {children}
    </Comp>
  );
}
