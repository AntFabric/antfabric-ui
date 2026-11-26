import { Text, View, type ViewStyle } from "react-native";
import { defineVariants, separatorSpec } from "@antfabric/ui-core";
import { slotProps } from "../../lib/part-classes";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { nativeClasses } from "../../lib/utils";
import * as SeparatorPrimitive from "../../primitives/separator";

export type SeparatorOrientation = "horizontal" | "vertical";
export type SeparatorInset = "none" | "sm" | "md";

export interface SeparatorProps extends RootProps {
  /** horizontal runs across its container; vertical takes the height of its row, at least an icon tall, and draws no label. */
  orientation?: SeparatorOrientation;
  /** A rule that only decorates is hidden from VoiceOver and TalkBack. Default: it is a separator. */
  decorative?: boolean;
  /** Space left around the rule so it stops short of its neighbours. none runs edge to edge. */
  inset?: SeparatorInset;
  /** Words centred on a horizontal rule, such as "Today"; they also name it. */
  children?: string;
  /** Classes over the root, merged over the separator's own. */
  className?: string;
  style?: ViewStyle;
}

/** The web's spec, as the phone applies it (`nativeClasses`: what a view already is left out). */
const separator = defineVariants(separatorSpec, { merge: nativeClasses });

/** A hairline rule, horizontal or vertical; a text child is a label centred on a horizontal rule. It was Divider in 1.2. */
export function Separator({ orientation = "horizontal", decorative = false, inset = "none", children, className, style, testID, ...rest }: SeparatorProps) {
  const { separator: rootClass, "separator-rule": ruleClass, "separator-label": labelClass } = separator({ orientation, inset });
  const vertical = orientation === "vertical";
  const label = !vertical && children ? children : null;
  const rule = (key: string) => <View key={key} testID={partId(testID, "separator", "rule")} {...slotProps("separator-rule")} className={ruleClass} />;
  return (
    <SeparatorPrimitive.Root
      testID={partId(testID, "separator", "root")}
      {...slotProps("separator")}
      orientation={orientation}
      decorative={decorative}
      accessibilityLabel={label ?? undefined}
      {...rootProps(rest)}
      className={nativeClasses(rootClass, className)}
      style={style}
    >
      {label === null ? (
        rule("rule")
      ) : (
        <>
          {rule("start")}
          <Text testID={partId(testID, "separator", "label")} {...slotProps("separator-label")} className={labelClass}>
            {label}
          </Text>
          {rule("end")}
        </>
      )}
    </SeparatorPrimitive.Root>
  );
}
