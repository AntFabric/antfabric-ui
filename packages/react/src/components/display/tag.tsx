import { Children, type ComponentProps, type ReactNode } from "react";
import { defineVariants, tagSpec, textOf } from "@antfabric/ui-core";
import { PartClasses } from "../../lib/part-classes";
import { cn } from "../../lib/utils";

export type TagTone = "neutral" | "brand" | "success" | "warning" | "danger" | "info";
export type TagSize = "sm" | "md";
export type TagColor = "ink" | "indigo" | "green" | "ochre" | "red" | "agent";

const tag = defineVariants(tagSpec, { merge: cn });

/** The label's line: text children on one line, truncated. It names no part. */
const LABEL = "block box-border m-0 min-w-0 wrap-anywhere truncate";

/** Every prop of a `<span>` passes through; the ones the docs name are spelt out here. */
export interface TagProps extends Omit<ComponentProps<"span">, "children" | "color"> {
  /** The content, in order: an `<Icon>` before the words (a lock for Private), then the words (one line, truncated). */
  children?: ReactNode;
  /** One colour family per tone in every theme. brand is blue, not coral: a status tag never says "needs you". */
  tone?: TagTone;
  /** md is the platform's own tag; sm is the phone's dense one. Both are 2 × 8 on web and desktop. */
  size?: TagSize;
  /** A colour marker before the words, an identity colour (the palette for a person's or thing's colour). The words still say the meaning. */
  color?: TagColor;
  /** Classes over the tag, merged over its own. */
  className?: string;
}

/**
 * A small square-cornered label for metadata: a status, a priority, a kind. A fact about the row it sits in, never a control: no press, no hover, not
 * focusable. Its children are its content (an `<Icon>` before the words).
 *
 *   <Tag tone="success">On track</Tag>
 */
export function Tag({ tone = "neutral", size = "md", color, className, title, children, ...props }: TagProps) {
  const { tag: rootClass, "tag-icon": iconClass, "tag-dot": dotClass } = tag({ tone, size, color });
  return (
    <span data-slot="tag" title={title ?? (textOf(children) || undefined)} {...props} className={cn(rootClass, className)}>
      {color ? <span aria-hidden data-slot="tag-dot" className={dotClass} /> : null}
      <PartClasses.Provider value={{ icon: { slot: "tag-icon", className: iconClass } }}>
        {Children.map(children, (child) => (typeof child === "string" || typeof child === "number" ? <span className={LABEL}>{child}</span> : child))}
      </PartClasses.Provider>
    </span>
  );
}
