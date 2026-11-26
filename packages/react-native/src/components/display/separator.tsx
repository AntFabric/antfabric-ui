import { Text, View, type ViewStyle } from "react-native";
import { createStyles, useTheme } from "../../theme";
import { font } from "../../lib/type";
import { slotProps } from "../../lib/part-classes";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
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
  /** Classes over the root, for an app styled with Uniwind. */
  className?: string;
  style?: ViewStyle;
}

/** The look as the web's spec says it (`packages/core/src/variants/display/separator.ts`), from the tokens, while the phone has no Uniwind. */
const useStyles = createStyles((t) => ({
  horizontal: { flexDirection: "row", alignItems: "center", alignSelf: "stretch", gap: t.space.md },
  vertical: { flexDirection: "column", alignItems: "center", alignSelf: "stretch", gap: t.space.md },
  sm: { margin: t.space.sm },
  md: { margin: t.space.md },
  rule: { flex: 1, backgroundColor: t.color.border.subtle },
  ruleHorizontal: { height: t.border.width.hairline, minWidth: t.space.xl },
  ruleVertical: { width: t.border.width.hairline, minHeight: t.size.icon.default },
  label: { flexShrink: 1, textAlign: "center" },
}));

/** A hairline rule, horizontal or vertical; a text child is a label centred on a horizontal rule. It was Divider in 1.2. */
export function Separator({ orientation = "horizontal", decorative = false, inset = "none", children, className, style, testID, ...rest }: SeparatorProps) {
  const s = useStyles();
  const { t } = useTheme();
  // The label's type is written inline, as the 1.2 recipe wrote it: a font stack in a StyleSheet class keeps its quotes unescaped.
  const type = { color: t.color.text.muted, ...font("medium", "sans", t), fontSize: t.font.size.caption, lineHeight: t.font.lineHeight.caption };
  const vertical = orientation === "vertical";
  const label = !vertical && children ? children : null;
  const rule = (key: string) => <View key={key} testID={partId(testID, "separator", "rule")} {...slotProps("separator-rule")} style={[s.rule, vertical ? s.ruleVertical : s.ruleHorizontal]} />;
  return (
    <SeparatorPrimitive.Root
      testID={partId(testID, "separator", "root")}
      {...slotProps("separator")}
      orientation={orientation}
      decorative={decorative}
      accessibilityLabel={label ?? undefined}
      {...rootProps(rest)}
      {...(className ? { className } : {})}
      style={[vertical ? s.vertical : s.horizontal, inset !== "none" && s[inset], style]}
    >
      {label === null ? (
        rule("rule")
      ) : (
        <>
          {rule("start")}
          <Text testID={partId(testID, "separator", "label")} {...slotProps("separator-label")} style={[s.label, type]}>
            {label}
          </Text>
          {rule("end")}
        </>
      )}
    </SeparatorPrimitive.Root>
  );
}
