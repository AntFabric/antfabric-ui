import { useEffect, useRef } from "react";
import { Animated, Easing, Image, Platform, Pressable, View, type ViewStyle } from "react-native";
import { defineVariants, fabPhone, fabSpec } from "@antfabric/ui-core";
import { withUniwind } from "uniwind";
import { createStyles, useTheme } from "../../theme";
import { GlassSurface } from "../../lib/glass";
import { Icon, type IconName } from "../../lib/icon";
import { reducedMotion } from "../../lib/motion";
import { PartClasses, slotProps } from "../../lib/part-classes";
import { usePress } from "../../lib/press";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { nativeClasses, shadowStyle, splitType } from "../../lib/utils";

export type FabVariant = "ink" | "tint" | "raised";

/** The web's spec, as the phone applies it (`nativeClasses`: what a view already is left out), and the phone's own frame. */
const fab = defineVariants(fabSpec, { merge: nativeClasses });
const frame = defineVariants(fabPhone, { merge: nativeClasses });
/** The glass material takes the disc's `className` as its style, as a view does. */
const Glass = withUniwind(GlassSurface);

export interface FabProps extends RootProps {
  /** ink is the inverse-surface disc, a product's primary action. tint is the brand-tint disc, the one prominent action. raised is the card-filled disc with a hairline and the float shadow. */
  variant?: FabVariant;
  icon: IconName;
  /** The accessibility label. Never optional — the disc has no text. */
  label: string;
  /** An image drawn instead of the icon — a brand mark (32pt) on the tint disc. */
  src?: string;
  disabled?: boolean;
  /** A press wiggles the glyph (0.8 s) and `onPress` fires when the wiggle ENDS, because the sheet it opens covers the disc. One pending press at a time; at once under Reduce Motion. */
  wiggle?: boolean;
  onPress?: () => void;
  /** Classes over the frame, merged over its own (through Uniwind). */
  className?: string;
  style?: ViewStyle;
}

const WIGGLE_MS = 800;

/** The brand mark drawn in place of the glyph: the kit's own 32pt (no example draws it, so it names no part). */
const useStyles = createStyles((t) => ({
  mark: { width: t.fab.markSize, height: t.fab.markSize },
}));

/**
 * The phone's Fab: the same props and parts as the web's, from the same spec through Uniwind. A frame (the press scale, the focus ring, the disabled fade)
 * around the disc (the fill, the hairline, the float shadow as a style). On iOS 26 ink and raised are Liquid Glass with an ink glyph. With `wiggle` the
 * glyph wiggles for 0.8 s and `onPress` fires when it ends.
 */
export function Fab({ variant = "ink", icon, label, src = "", disabled = false, wiggle = false, onPress, className, style, testID, ...rest }: FabProps) {
  const { t, glass } = useTheme();
  const s = useStyles();
  const press = usePress({ disabled });
  // iOS 26: ink and raised are glass discs with ink glyphs; the tint disc stays tinted, the one prominent action.
  const isGlass = glass && variant !== "tint";
  const classes = fab({ variant });
  const frameClass = frame({ glass: isGlass }).fab;
  const disc = splitType(nativeClasses(classes["fab-disc"], frame({ glass: isGlass })["fab-disc"]));
  // Glass takes the system's material; the raised disc's float shadow is a style, as Uniwind 1.14 writes none.
  const lift = variant === "raised" && !isGlass ? shadowStyle(t, "float") : undefined;
  const force = press.pressed ? "active" : press.focused ? "focus-visible" : undefined;

  // `wiggle` wiggles the glyph and fires when the wiggle ends; one pending open at a time, cleared on unmount.
  const swing = useRef(new Animated.Value(0)).current;
  const pending = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (pending.current) clearTimeout(pending.current);
    },
    [],
  );
  // Disabled mid-wiggle: the press is dropped and the glyph settles, so a Fab turned off never fires.
  useEffect(() => {
    if (!disabled || !pending.current) return;
    clearTimeout(pending.current);
    pending.current = null;
    swing.stopAnimation();
    swing.setValue(0);
  }, [disabled, swing]);
  const activate = () => {
    if (!wiggle) return onPress?.();
    if (pending.current) return;
    // Read when pressed, so a change in Settings counts at once.
    if (reducedMotion()) return onPress?.();
    swing.setValue(0);
    Animated.timing(swing, { toValue: 1, duration: WIGGLE_MS, easing: Easing.linear, useNativeDriver: Platform.OS !== "web" }).start();
    pending.current = setTimeout(() => {
      pending.current = null;
      onPress?.();
    }, WIGGLE_MS);
  };
  const steps = [0, 0.2, 0.4, 0.6, 0.8, 1];
  const glyph = {
    transform: [
      { translateX: swing.interpolate({ inputRange: steps, outputRange: [0, -1.5, 1.5, -1, 0.5, 0] }) },
      { rotate: swing.interpolate({ inputRange: steps, outputRange: ["0deg", "-14deg", "10deg", "-8deg", "4deg", "0deg"] }) },
    ],
  };

  const Surface = isGlass ? Glass : View;
  return (
    <Pressable
      testID={partId(testID, "fab", "root")}
      {...slotProps("fab")}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: press.disabled }}
      disabled={press.disabled}
      onPress={() => activate()}
      {...press.handlers}
      {...rootProps(rest)}
      className={nativeClasses(frameClass, className)}
      data-af-force={force}
      style={[press.focused ? shadowStyle(t, "focus") : undefined, style]}
    >
      <Surface testID={partId(testID, "fab", "disc")} {...(isGlass ? { slot: "fab-disc" } : slotProps("fab-disc"))} className={disc.view} style={lift}>
        {src ? (
          <Image source={{ uri: src }} accessibilityIgnoresInvertColors style={s.mark} />
        ) : (
          <Animated.View style={glyph}>
            <PartClasses.Provider value={{ icon: { slot: "fab-icon", className: classes["fab-icon"], colorClassName: disc.text, force, testID: partId(testID, "fab", "icon") } }}>
              <Icon name={icon} />
            </PartClasses.Provider>
          </Animated.View>
        )}
      </Surface>
    </Pressable>
  );
}
