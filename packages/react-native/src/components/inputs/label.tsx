import type { ReactNode } from "react";
import type { TextStyle } from "react-native";
import { defineVariants, labelSpec } from "@antfabric/ui-core";
import { fontScale } from "../../lib/type";
import { slotProps } from "../../lib/part-classes";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { nativeClasses, splitType } from "../../lib/utils";
import * as LabelPrimitive from "../../primitives/label";

export interface LabelProps extends RootProps {
  /** The words. */
  children?: ReactNode;
  /** Faded and not pressable, beside a disabled control. */
  disabled?: boolean;
  /** Pressed: focus or toggle the control it names. */
  onPress?: () => void;
  /** Classes over the label's words, merged over its own. */
  className?: string;
  /** Its id, for the control's `accessibilityLabelledBy`. */
  nativeID?: string;
  style?: TextStyle;
}

/** The web's spec, as the phone applies it (`nativeClasses`: what a view already is left out). */
const label = defineVariants(labelSpec, { merge: nativeClasses });

/**
 * The name of a field. The control points at its `nativeID` with `accessibilityLabelledBy`; a press on it calls `onPress`. The web's one
 * element is two on the phone: the pressable row takes the layout classes and the text the type (`splitType`), told it is disabled through
 * `data-af-force` (the phone has no `peer-disabled:`).
 */
export function Label({ children, disabled = false, onPress, className, style, testID, nativeID, ...rest }: LabelProps) {
  const { view, text } = splitType(label().label);
  return (
    <LabelPrimitive.Root testID={partId(testID, "label", "root")} nativeID={nativeID} {...slotProps("label")} disabled={disabled} onPress={onPress ? () => onPress() : undefined} {...rootProps(rest)} className={view}>
      <LabelPrimitive.Text maxFontSizeMultiplier={fontScale.control} className={nativeClasses(text, className)} data-af-force={disabled ? "disabled" : undefined} style={style}>
        {children}
      </LabelPrimitive.Text>
    </LabelPrimitive.Root>
  );
}
