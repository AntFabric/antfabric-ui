import { useEffect, useRef, useState } from "react";
import { Animated, Easing, Platform, Text, View, type ViewStyle } from "react-native";
import { defineVariants, progressSpec, useStrings, type KitStrings } from "@antfabric/ui-core";
import { createStyles, useTheme } from "../../theme";
import { slotProps } from "../../lib/part-classes";
import { bezier, useReducedMotion } from "../../lib/motion";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { fontScale } from "../../lib/type";
import { nativeClasses, splitType } from "../../lib/utils";
import * as Primitive from "../../primitives/progress";
import { Button } from "../actions/button";
import { Icon } from "../../lib/icon";

export type ProgressTone = "brand" | "neutral" | "success" | "danger";
export type ProgressAction = "none" | "cancel" | "retry";

/** The web's spec, as the phone applies it (`nativeClasses`: what a view already is left out, and the web's transition and animation, which the phone drives with Animated). */
const progress = defineVariants(progressSpec, { merge: nativeClasses });

/** The fill: an Animated `View`, which is Uniwind's, so it reads `className`. */
const Fill = Animated.createAnimatedComponent(View);

export interface ProgressProps extends RootProps {
  /** 0–100, clamped (the app's 0–1 is multiplied by 100 before it gets here). A NaN draws indeterminate. */
  value?: number;
  /** The size is not known yet. No value is announced. */
  indeterminate?: boolean;
  /** Accessibility label of the bar. Left out, the bar is named by its `title` when it has one, else "Progress". */
  label?: string;
  /** brand while it moves; success when done; danger when it stopped and needs you; neutral for a quiet measure. */
  tone?: ProgressTone;
  /** Turns the bar into an upload row: the file or job name, one line. */
  title?: string;
  /** How much has moved, in units a person reads: "2.1 of 5.3 MB". */
  detail?: string;
  /** The row's one control: Cancel while it moves, Retry once it has failed. */
  action?: ProgressAction;
  onCancel?: () => void;
  onRetry?: () => void;
  /** Classes over the root, merged over the progress's own (through Uniwind). */
  className?: string;
  /** This bar's built-in text (the default name, the Cancel and Retry labels) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["progress"]>;
  style?: ViewStyle;
}

const native = Platform.OS !== "web";

/** What no class says: the control's pull into the row's edge. */
const useStyles = createStyles(() => ({
  control: { marginEnd: -4 },
}));

/**
 * A thin fill for work with a known size, or an indeterminate segment when it is not; with a `title`, an upload row. The phone's Progress is the
 * web's, from the same spec through Uniwind, on the vendored Progress primitive. A known value eases to its width; an unknown one sweeps a third
 * of the track across it every 1.4s, and Reduce Motion parks it in the middle.
 */
export function Progress({ value, indeterminate = false, label, tone = "brand", title = "", detail = "", action = "none", onCancel, onRetry, className, strings, style, testID, ...rest }: ProgressProps) {
  const { t } = useTheme();
  const s = useStyles();
  const str = useStrings("progress", strings);
  // No value yet (a NaN too) is an unknown size, drawn moving, never a made-up percent.
  const unknown = indeterminate || value === undefined || Number.isNaN(value);
  const pct = unknown ? 0 : Math.min(100, Math.max(0, value));
  const classes = progress({ tone, indeterminate: unknown });
  const { "progress-header": headerClass, "progress-title": titleClass, "progress-detail": detailClass, "progress-track": trackClass, "progress-indicator": indicatorClass } = classes;
  const reduceMotion = useReducedMotion();

  // A known value eases to its new width.
  const width = useRef(new Animated.Value(pct)).current;
  useEffect(() => {
    if (reduceMotion) {
      width.setValue(pct);
      return;
    }
    const run = Animated.timing(width, { toValue: pct, duration: t.motion.duration.slow, easing: Easing.ease, useNativeDriver: false });
    run.start();
    return () => run.stop();
  }, [pct, width, t.motion.duration.slow, reduceMotion]);

  // An unknown one slides a third of the track across it, every 1.4 s; reduced motion parks it in the middle.
  const [span, setSpan] = useState(0);
  const slide = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!unknown || reduceMotion) return;
    const run = Animated.loop(Animated.timing(slide, { toValue: 1, duration: 1400, easing: bezier(t.motion.easing.standard), useNativeDriver: native }));
    run.start();
    return () => run.stop();
  }, [unknown, slide, t.motion.easing.standard, reduceMotion]);
  const x = reduceMotion ? span * 0.34 : slide.interpolate({ inputRange: [0, 1], outputRange: [-span * 0.32, span * 0.8] });

  return (
    <View {...rootProps(rest)} testID={partId(testID, "progress", "root")} {...slotProps("progress")} className={nativeClasses(splitType(classes.progress).view, className)} style={style}>
      {title ? (
        <View testID={partId(testID, "progress", "header")} {...slotProps("progress-header")} className={headerClass}>
          <Text testID={partId(testID, "progress", "title")} {...slotProps("progress-title")} numberOfLines={1} maxFontSizeMultiplier={fontScale.content} className={titleClass}>
            {title}
          </Text>
          {detail ? (
            <Text testID={partId(testID, "progress", "detail")} {...slotProps("progress-detail")} numberOfLines={1} maxFontSizeMultiplier={fontScale.content} className={detailClass}>
              {detail}
            </Text>
          ) : null}
          {action === "cancel" ? <Button
            size="icon-sm"
            variant="ghost"
            accessibilityLabel={str("cancelUpload", { name: title })}
            onPress={() => onCancel?.()}
            style={s.control}
          >
            <Icon name="x" />
          </Button> : null}
          {action === "retry" ? <Button
            size="icon-sm"
            variant="ghost"
            accessibilityLabel={str("retryUpload", { name: title })}
            onPress={() => onRetry?.()}
            style={s.control}
          >
            <Icon name="rotate-ccw" />
          </Button> : null}
        </View>
      ) : null}
      <Primitive.Root
        value={unknown ? null : pct}
        max={100}
        accessibilityLabel={label ?? (title || str("label"))}
        aria-valuenow={unknown ? undefined : pct}
        aria-valuetext={!unknown && detail ? detail : undefined}
        accessibilityValue={unknown ? undefined : { min: 0, max: 100, now: pct, text: detail || undefined }}
        accessibilityState={{ busy: unknown || (pct < 100 && tone !== "danger") }}
        onLayout={(e) => setSpan(e.nativeEvent.layout.width)}
        testID={partId(testID, "progress", "track")}
        {...slotProps("progress-track")}
        className={trackClass}
      >
        <Primitive.Indicator asChild>
          {unknown ? (
            <Fill testID={partId(testID, "progress", "fill")} {...slotProps("progress-indicator")} className={indicatorClass} style={{ width: "32%", transform: [{ translateX: x }] }} />
          ) : (
            // The width is an animated value, which a class cannot say: it goes in the style, after the classes.
            <Fill
              testID={partId(testID, "progress", "fill")}
              {...slotProps("progress-indicator")}
              className={indicatorClass}
              style={{ width: width.interpolate({ inputRange: [0, 100], outputRange: ["0%", "100%"] }) }}
            />
          )}
        </Primitive.Indicator>
      </Primitive.Root>
    </View>
  );
}
