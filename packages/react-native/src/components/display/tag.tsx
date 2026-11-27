import { Children, type ReactNode } from "react";
import { Text, View, type ViewStyle } from "react-native";
import { defineVariants, tagSpec } from "@antfabric/ui-core";
import { phoneClasses } from "../../lib/choice";
import { Icon } from "../../lib/icon";
import { PartClasses, slotProps } from "../../lib/part-classes";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { fontScale } from "../../lib/type";
import { nativeClasses, splitType } from "../../lib/utils";

export type TagTone = "neutral" | "brand" | "success" | "warning" | "danger" | "info";
export type TagSize = "sm" | "md";
export type TagColor = "ink" | "indigo" | "green" | "ochre" | "red" | "agent";

/** The web's spec, as the phone applies it (`nativeClasses`: what a view already is left out). */
const tag = defineVariants(tagSpec, { merge: nativeClasses });

/** What a view does not draw: the web's selection reset and its forced-colours outline (a phone has neither; 1.2's phone tag drew none). */
const bare = (classes: string) =>
  nativeClasses(phoneClasses(classes))
    .split(" ")
    .filter((c) => c && c !== "[user-select:none]" && !/(^|:)-?outline/.test(c))
    .join(" ");

/** The label shrinks inside its row, so a long one truncates instead of pushing the tag past its container. It names no part. */
const LABEL = "shrink";

export interface TagProps extends RootProps {
  /** The content, in order: an `<Icon>` before the words (a lock for Private), then the words (one line, truncated). */
  children?: ReactNode;
  /** One colour family per tone in every theme. brand is blue, not coral: a status tag never says "needs you". */
  tone?: TagTone;
  /** md is 4 × 8, to sit in a 44pt row; sm is 2 × 8, for the densest rows. */
  size?: TagSize;
  /** A colour marker before the words, an identity colour (the palette for a person's or thing's colour). The words still say the meaning. */
  color?: TagColor;
  /** Classes over the tag, merged over its own (through Uniwind). */
  className?: string;
  style?: ViewStyle;
}

/**
 * The phone's Tag: the same props as the web's, drawn from the same spec through Uniwind. A fact about its row, never a control: no press, and read
 * as part of the row's text. React Native has no inherited type, so the root's type classes go on the label (`splitType`) and its ink on the icon.
 */
export function Tag({ tone = "neutral", size = "md", color, className, style, testID, children, ...rest }: TagProps) {
  const { tag: rootClass, "tag-icon": iconClass, "tag-dot": dotClass } = tag({ tone, size, color });
  const root = splitType(bare(rootClass));
  return (
    <View testID={partId(testID, "tag", "root")} {...slotProps("tag")} {...rootProps(rest)} className={nativeClasses(root.view, className)} style={style}>
      {color ? <View testID={partId(testID, "tag", "dot")} {...slotProps("tag-dot")} className={bare(dotClass)} /> : null}
      <PartClasses.Provider value={{ icon: { slot: "tag-icon", className: iconClass, colorClassName: root.text, testID: partId(testID, "tag", "icon") } }}>
        {Children.map(children, (child) =>
          typeof child === "string" || typeof child === "number" ? (
            <Text numberOfLines={1} maxFontSizeMultiplier={fontScale.chrome} className={nativeClasses(root.text, LABEL)}>
              {child}
            </Text>
          ) : (
            child
          ),
        )}
      </PartClasses.Provider>
    </View>
  );
}
