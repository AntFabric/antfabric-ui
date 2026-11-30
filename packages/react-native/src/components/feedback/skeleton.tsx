import { useEffect, useState } from "react";
import { Animated, Easing, Platform, View, type DimensionValue, type ViewStyle } from "react-native";
import { defineVariants, skeletonSpec, useStrings, type KitStrings } from "@antfabric/ui-core";
import { withUniwind } from "uniwind";
import { announce } from "../../lib/a11y";
import { Enter as Entering, useReducedMotion } from "../../lib/motion";
import { slotProps } from "../../lib/part-classes";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { nativeClasses } from "../../lib/utils";

export type SkeletonShape = "line" | "block" | "circle" | "tag" | "panel" | "row";
export type SkeletonLead = "face" | "tile" | "none";

/** The entrance, with Uniwind reading its `className` (the root is an Animated view). */
const Enter = withUniwind(Entering);

/** The web's spec, as the phone applies it (`nativeClasses`: what a view already is left out, and the web's sheen, which the phone draws as slices). */
const skeleton = defineVariants(skeletonSpec, { merge: nativeClasses });

export interface SkeletonRow {
  /** Title bar width, pt. */
  title: number;
  /** Subtitle bar width, pt. */
  subtitle: number;
}

export interface SkeletonProps extends RootProps {
  /** A single shape, or `row`: the list-row preset (a lead, a title and a subtitle per row). */
  shape?: SkeletonShape;
  /** Shapes only: a length ("160px") or a percentage, sized to what is coming. */
  width?: string;
  /** Shapes only. */
  height?: string;
  /** What a screen reader hears, once: "Loading messages", not "Loading". */
  label?: string;
  /** Pass useSlowFlag(loading): laid out but invisible for the first 300 ms, so nothing jumps when it fades in. */
  visible?: boolean;
  /** Row preset: a face, an icon tile, or text only. */
  lead?: SkeletonLead;
  /** Row preset: 1 a name-only row, 2 name and subtitle, 3 name and a two-line subtitle. */
  lines?: 1 | 2 | 3;
  /** Row preset: a short line at the trailing edge (a time, an age). */
  trailing?: boolean;
  /** Row preset: one entry per row, with its bar widths. Vary them so a column never reads as one stamp. */
  rows?: SkeletonRow[];
  /** Classes over the root, merged over the skeleton's own (through Uniwind). */
  className?: string;
  /** This placeholder's built-in text (the default announcement) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["skeleton"]>;
  style?: ViewStyle;
}

/** One loop drives every shape on screen: started by the first visible skeleton, stopped by the last. */
const phase = new Animated.Value(0);
let users = 0;
let loop: Animated.CompositeAnimation | null = null;

function useSweep(on: boolean, reduceMotion: boolean) {
  useEffect(() => {
    if (!on || reduceMotion) return;
    if (users++ === 0) {
      phase.setValue(0);
      loop = Animated.loop(Animated.timing(phase, { toValue: 1, duration: 1400, easing: Easing.linear, useNativeDriver: Platform.OS !== "web" }));
      loop.start();
    }
    return () => {
      if (--users === 0) {
        loop?.stop();
        loop = null;
      }
    };
  }, [on, reduceMotion]);
}

/** The band's soft edges, as slices of the sheen colour: React Native draws no gradient of its own. */
const BAND = [0.2, 0.5, 0.85, 1, 0.85, 0.5, 0.2];

/** A grey shape with the sheen crossing it, from 160 before its leading edge to past its trailing one. The spec's `bg-skeleton` is the fill, `bg-skeleton-sheen` the band's colour. */
function Shape({ slot, className, style, testID, part }: { slot: string; className: string; style: ViewStyle; testID?: string; part: string }) {
  const reduceMotion = useReducedMotion();
  const [w, setW] = useState(0);
  const x = phase.interpolate({ inputRange: [0, 1], outputRange: [-160, w + 40] });
  return (
    <View testID={partId(testID, "skeleton", part)} {...slotProps(slot)} onLayout={(e) => setW(e.nativeEvent.layout.width)} className={nativeClasses(className, "overflow-hidden max-w-full")} style={style}>
      {reduceMotion ? null : (
        <Animated.View style={[{ position: "absolute", top: 0, bottom: 0, left: 0, width: 120, flexDirection: "row" }, { transform: [{ translateX: x }] }]}>
          {BAND.map((o, i) => (
            <View key={i} className="flex-1 bg-skeleton-sheen" style={{ opacity: o }} />
          ))}
        </Animated.View>
      )}
    </View>
  );
}

/** "160px" → 160; a percentage stays a percentage. */
const length = (v: string): DimensionValue => (v.trim().endsWith("%") ? (v.trim() as DimensionValue) : parseFloat(v) || 0);

/** The rows when the app passes none: widths that vary, so a column never reads as one stamp. */
const ROWS: SkeletonRow[] = [
  { title: 148, subtitle: 196 },
  { title: 96, subtitle: 140 },
  { title: 132, subtitle: 180 },
];

export function Skeleton({
  shape = "line",
  width = "160px",
  height = "12px",
  label,
  visible = true,
  lead = "face",
  lines = 2,
  trailing = false,
  rows = ROWS,
  className,
  strings,
  style,
  testID,
  ...rest
}: SkeletonProps) {
  const str = useStrings("skeleton", strings);
  const classes = skeleton({ shape, lead, visible });
  const { "skeleton-bar": skeletonBarClass, "skeleton-lead": skeletonLeadClass, "skeleton-row": skeletonRowClass, "skeleton-shape": skeletonShapeClass, "skeleton-subtitle": skeletonSubtitleClass, "skeleton-title": skeletonTitleClass } = classes;
  // An invisible skeleton does not run the loop.
  const reduceMotion = useReducedMotion();
  useSweep(visible, reduceMotion);
  const name = label ?? str("loading");
  // A one-line row has a small lead, as the web's does.
  const leadSize = lines === 1 ? "size-5" : "size-9";
  // iOS has no live regions: the placeholder is spoken once, when it appears.
  useEffect(() => {
    if (visible) announce(name);
  }, [name, visible]);
  const bar = (w: number, h: "h-2.5" | "h-2", part = "bar") => <Shape slot="skeleton-bar" part={part} testID={testID} className={nativeClasses(skeletonBarClass, h)} style={{ width: w }} />;
  return (
    <Enter
      // Laid out but invisible until `visible`; then it fades in.
      testID={partId(testID, "skeleton", "root")}
      {...slotProps("skeleton")}
      key={visible ? "on" : "off"}
      motion={visible ? "fade" : false}
      // Invisible for its first moments: nothing is said, and nothing is there to find.
      accessible={visible}
      accessibilityElementsHidden={!visible}
      importantForAccessibility={visible ? "auto" : "no-hide-descendants"}
      role="status"
      accessibilityLabel={name}
      accessibilityState={{ busy: true }}
      {...rootProps(rest)}
      className={nativeClasses(classes.skeleton, className)}
      style={style}
    >
      {shape !== "row" ? (
        <Shape slot="skeleton-shape" part="shape" testID={testID} className={skeletonShapeClass} style={{ width: length(width), height: length(height) }} />
      ) : (
        rows.map((spec, i) => (
          <View key={i} testID={partId(testID, "skeleton", "row")} {...slotProps("skeleton-row")} importantForAccessibility="no-hide-descendants" className={skeletonRowClass}>
            {lead !== "none" ? <Shape slot="skeleton-lead" part="lead" testID={testID} className={nativeClasses(skeletonLeadClass.replace(/(^| )shrink-0(?= |$)/, ""), leadSize)} style={lead === "tile" ? { borderRadius: lines === 1 ? 6 : 10 } : {}} /> : null}
            <View className="flex-1 min-w-0 gap-px">
              <View testID={partId(testID, "skeleton", "titleBox")} {...slotProps("skeleton-title")} className={skeletonTitleClass}>
                {bar(spec.title, "h-2.5")}
              </View>
              {lines >= 2 ? (
                <View testID={partId(testID, "skeleton", "subBox")} {...slotProps("skeleton-subtitle")} className={skeletonSubtitleClass}>
                  {bar(spec.subtitle, "h-2")}
                </View>
              ) : null}
              {lines === 3 ? (
                <View testID={partId(testID, "skeleton", "subBox")} {...slotProps("skeleton-subtitle")} className={skeletonSubtitleClass}>
                  {bar(168, "h-2")}
                </View>
              ) : null}
            </View>
            {trailing ? (
              <View testID={partId(testID, "skeleton", "subBox")} {...slotProps("skeleton-subtitle")} className={skeletonSubtitleClass}>
                {bar(32, "h-2")}
              </View>
            ) : null}
          </View>
        ))
      )}
    </Enter>
  );
}
