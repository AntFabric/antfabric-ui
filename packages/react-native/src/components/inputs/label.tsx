import type { ReactNode } from "react";
import type { TextStyle, ViewStyle } from "react-native";
import { createStyles, useTheme } from "../../theme";
import { font, fontScale } from "../../lib/type";
import { slotProps } from "../../lib/part-classes";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import * as LabelPrimitive from "../../primitives/label";

export interface LabelProps extends RootProps {
  /** The words. */
  children?: ReactNode;
  /** Faded and not pressable, beside a disabled control. */
  disabled?: boolean;
  /** Pressed: focus or toggle the control it names. */
  onPress?: () => void;
  /** Classes over the label, for an app styled with Uniwind. */
  className?: string;
  /** Its id, for the control's `accessibilityLabelledBy`. */
  nativeID?: string;
  style?: TextStyle;
}

/** A field label's type (TextField's on the phone: body-small, semibold, body ink), from the tokens while the phone has no Uniwind. */
const useStyles = createStyles((t) => ({
  root: { flexDirection: "row", alignItems: "center", gap: t.space.sm } satisfies ViewStyle,
}));

/** The name of a field. The control points at its `nativeID` with `accessibilityLabelledBy`; a press on it calls `onPress`. */
export function Label({ children, disabled = false, onPress, className, style, testID, nativeID, ...rest }: LabelProps) {
  const s = useStyles();
  const { t } = useTheme();
  // The type is written inline: a font stack in a StyleSheet class keeps its quotes unescaped.
  const type = { color: disabled ? t.color.text.faint : t.color.text.body, ...font("semibold", "sans", t), fontSize: t.font.size.bodySm, lineHeight: t.font.lineHeight.bodySm };
  return (
    <LabelPrimitive.Root testID={partId(testID, "label", "root")} nativeID={nativeID} {...slotProps("label")} disabled={disabled} onPress={onPress ? () => onPress() : undefined} {...rootProps(rest)} style={s.root}>
      <LabelPrimitive.Text maxFontSizeMultiplier={fontScale.control} {...(className ? { className } : {})} style={[type, style]}>
        {children}
      </LabelPrimitive.Text>
    </LabelPrimitive.Root>
  );
}
