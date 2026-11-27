import type { ReactNode } from "react";
import { Text as RNText, type TextStyle } from "react-native";
import { defineVariants, textSpec } from "@antfabric/ui-core";
import { fontScale } from "../../lib/type";
import { slotProps } from "../../lib/part-classes";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { nativeClasses } from "../../lib/utils";
import { Slot } from "../../primitives/slot";

export type TextVariant = "micro" | "caption" | "body-sm" | "body" | "title" | "lead" | "h3" | "h2" | "h1" | "display";
export type TextTone = "default" | "strong" | "subtle" | "faint" | "muted" | "brand" | "danger" | "success" | "warning" | "info" | "link";
export type TextWeight = "normal" | "medium" | "semibold" | "bold";
export type TextAlign = "start" | "center" | "end";
export type TextLines = "1" | "2" | "3" | "4" | "5" | "6";

/** The web's spec, as the phone applies it. The web's `truncate` and `line-clamp-N` are `numberOfLines` here, so those classes are left out. */
const text = defineVariants(textSpec, {
  merge: (...c) =>
    nativeClasses(...c)
      .split(" ")
      .filter((k) => k !== "truncate" && !k.startsWith("line-clamp-"))
      .join(" "),
});

export interface TextProps extends RootProps {
  /** The words. */
  children?: ReactNode;
  /** The type role: its size and line height. */
  variant?: TextVariant;
  /** The ink, a text colour role of the theme. */
  tone?: TextTone;
  /** The weight, drawn from the font file of that weight. */
  weight?: TextWeight;
  /** Where the words sit in the line. */
  align?: TextAlign;
  /** One line, cut with an ellipsis. */
  truncate?: boolean;
  /** At most this many lines, the last cut with an ellipsis. */
  lines?: TextLines;
  /** The monospace face, for code, ids and paths. */
  mono?: boolean;
  /** Draws the type on its one child (a `Text`) instead of a `Text` of its own. */
  asChild?: boolean;
  /** Classes over the text, merged over its own. */
  className?: string;
  style?: TextStyle;
}

/** Words in a type role, an ink and a weight. It scales with Dynamic Type up to twice its size. */
export function Text({ variant = "body", tone = "default", weight = "normal", align = "start", truncate, lines, mono, asChild = false, className, style, testID, children, ...rest }: TextProps) {
  const Root = asChild ? (Slot as unknown as typeof RNText) : RNText;
  const classes = text({ variant, tone, weight, align, lines, truncate: truncate ?? false, mono: mono ?? false }).text;
  return (
    <Root
      testID={partId(testID, "text", "root")}
      {...slotProps("text")}
      maxFontSizeMultiplier={fontScale.content}
      numberOfLines={lines ? Number(lines) : truncate ? 1 : undefined}
      ellipsizeMode="tail"
      {...rootProps(rest)}
      className={nativeClasses(classes, className)}
      style={style}
    >
      {children}
    </Root>
  );
}
