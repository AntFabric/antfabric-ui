import type { ComponentType } from "react";
import { ActivityIndicator, Platform, View, type ViewStyle } from "react-native";
import { withUniwind } from "uniwind";
import type { IconName } from "@antfabric/ui-core";
import { useTheme } from "../theme";
import { iconFor } from "./icons";
import { slotProps, useChildPart, type ChildPart } from "./part-classes";

/** A lucide icon name in kebab case (`"trash-2"`, `"chevron-right"`), the same names as the React kit, or the icon component itself (`Trash2` from `lucide-react-native`). */
export type { IconComponent, IconName } from "@antfabric/ui-core";

type Glyph = ComponentType<{ size?: number; color?: string; strokeWidth?: number; style?: ViewStyle; testID?: string; "data-testid"?: string; "data-slot"?: string }>;

export interface IconProps {
  name: IconName;
  /** Points. Defaults to the phone's medium icon. */
  size?: number;
  /** Required in practice: React Native has no inherited text colour, so an icon does not pick one up. */
  color?: string;
  /** Defaults to the phone's weight (1.5). Small glyphs on a fill (a tick in a box) are drawn heavier. */
  strokeWidth?: number;
  /** The recipe part this icon draws (`<id>.<part>`), when it is one. */
  testID?: string;
  style?: ViewStyle;
}

/** What a class-styled part's child takes from Uniwind: the part, and the classes its size and ink are read from. */
type Classed = { within?: ChildPart; sizeClassName?: string; colorClassName?: string; "data-af-force"?: string };

/**
 * A lucide icon by name or as a component, stroked at the phone's weight (1.5). A name is drawn from the kit's registry (the icons the kit
 * draws itself, and whatever the app adds with `registerIcons`); a name nobody registered draws an empty box of the icon's size.
 */
export function Icon(props: IconProps) {
  // Inside a 2.0 component (a Button's child) the icon is its part: the component decides its size, ink and test id unless the icon says.
  const within = useChildPart("icon");
  if (within && (within.className !== undefined || within.colorClassName !== undefined))
    return <ClassedIcon {...props} within={within} sizeClassName={within.className} colorClassName={within.colorClassName} data-af-force={within.force} />;
  return <IconDrawn {...props} within={within} />;
}

function IconDrawn({ name, size, color, strokeWidth, testID, style, within }: IconProps & Classed) {
  const { t } = useTheme();
  const s = size ?? within?.size ?? t.size.icon.default;
  const ink = color ?? within?.color ?? t.color.text.body;
  const id = testID ?? within?.testID;
  const look = style ?? within?.style;
  const Drawn = (typeof name === "string" ? iconFor(name) : name) as Glyph | null;
  if (!Drawn) return <View testID={`missing-icon:${name as string}`} {...slotProps(within?.slot)} style={[{ width: s, height: s }, look]} />;
  // In the catalogue (React Native Web) the glyph is a DOM <svg>, which takes `data-testid` (and `data-slot`) and rejects `testID`.
  return <Drawn size={s} color={ink} strokeWidth={strokeWidth ?? t.size.stroke.default} style={look} {...(Platform.OS === "web" ? { "data-testid": id, ...(within ? { "data-slot": within.slot } : {}) } : { testID: id })} />;
}

/**
 * An icon that is a class-styled part. Uniwind resolves its size from the slot's classes (their width: `size-icon-md`) and its ink from the
 * classes that carry it (their `color`), with the control's state on the element (`data-af-force`) so `active:` ink applies. A glyph takes a
 * size and a colour, not a style, so nothing else of those classes is drawn; a `size` or `color` the icon is given wins.
 */
const ClassedIcon = withUniwind(IconDrawn as ComponentType<IconProps & Classed>, {
  size: { fromClassName: "sizeClassName", styleProperty: "width" },
  color: { fromClassName: "colorClassName", styleProperty: "color" },
});

interface SpinnerProps {
  size?: number;
  color?: string;
  label?: string;
  decorative?: boolean;
  testID?: string;
  style?: ViewStyle;
}

/**
 * The platform's own activity indicator, in a box the size of an icon so swapping one for the other does not move the label. Inside a
 * control that already says it is busy, `decorative` hides it from VoiceOver and TalkBack.
 */
export function Spinner(props: SpinnerProps) {
  // Inside a 2.0 component (a loading Button) the spinner is its part, sized and inked by it.
  const within = useChildPart("spinner");
  if (within && (within.className !== undefined || within.colorClassName !== undefined))
    return <ClassedSpinner {...props} within={within} sizeClassName={within.className} colorClassName={within.colorClassName} data-af-force={within.force} />;
  return <SpinnerDrawn {...props} within={within} />;
}

function SpinnerDrawn({ size, color, label = "Loading", decorative = false, testID, style, within }: SpinnerProps & Classed) {
  const { t } = useTheme();
  const s = size ?? within?.size ?? t.size.icon.default;
  const a11y = decorative ? { accessible: false, importantForAccessibility: "no-hide-descendants" as const } : { accessibilityRole: "progressbar" as const, accessibilityLabel: label };
  return (
    <View {...a11y} testID={testID ?? within?.testID} {...slotProps(within?.slot)} style={[{ width: s, height: s, alignItems: "center", justifyContent: "center" }, style ?? within?.style]}>
      <ActivityIndicator size="small" color={color ?? within?.color ?? t.color.text.muted} style={s < 20 ? { transform: [{ scale: s / 20 }] } : undefined} />
    </View>
  );
}

/** A spinner that is a class-styled part, sized and inked from classes as `ClassedIcon` is. */
const ClassedSpinner = withUniwind(SpinnerDrawn as ComponentType<SpinnerProps & Classed>, {
  size: { fromClassName: "sizeClassName", styleProperty: "width" },
  color: { fromClassName: "colorClassName", styleProperty: "color" },
});
