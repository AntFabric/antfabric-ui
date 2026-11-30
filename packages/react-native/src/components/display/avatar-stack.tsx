import { Pressable, Text, View, type ViewStyle } from "react-native";
import { avatarStackPressable, avatarStackSpec, defineVariants, useStrings, type KitStrings, type Person } from "@antfabric/ui-core";
import { createStyles, useTheme } from "../../theme";
import { hitSlopTo } from "../../lib/a11y";
import { slotProps } from "../../lib/part-classes";
import { usePress } from "../../lib/press";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { fontScale } from "../../lib/type";
import { nativeClasses, shadowStyle, splitType } from "../../lib/utils";
import { Avatar } from "./avatar";

export type AvatarStackSize = "xs" | "sm" | "md";
export type AvatarStackGround = "default" | "sidebar" | "recessed" | "selected";

/** The web's spec, as the phone applies it (`nativeClasses`: what a view already is left out). */
const avatarStack = defineVariants(avatarStackSpec, { merge: nativeClasses });
const pressable = defineVariants(avatarStackPressable, { merge: nativeClasses });

/** The parts a product styles through `classNames`, by the `data-slot` each draws. */
export type AvatarStackSlot = "avatar-stack-face" | "avatar-stack-more" | "avatar-stack-count";

export interface AvatarStackProps extends RootProps {
  /** Resolved people, in order. The first is the lead (the thread's author, the meeting's host) and is drawn on top. */
  people: Person[];
  /** Faces drawn before the rest collapse into +N. The app's AvatarStack draws 4. */
  max?: 2 | 3 | 4 | 5;
  /** Everyone in the group when `people` is only a preview. 0 means `people` is everyone. */
  total?: number;
  size?: AvatarStackSize;
  /** The surface the stack sits on: each face's ring is cut in that colour. */
  ground?: AvatarStackGround;
  /** Makes the stack a button (a header's member stack that opens the members list). Left out, it is a plain group. */
  onPress?: () => void;
  /** Classes over the root, merged over the stack's own (through Uniwind). */
  className?: string;
  /** Classes per part, by `data-slot`, merged over each part's own (through Uniwind). */
  classNames?: Partial<Record<AvatarStackSlot, string>>;
  /** Built-in text (the stack's accessible names) for this instance. */
  strings?: Partial<KitStrings["avatar-stack"]>;
  style?: ViewStyle;
}

/** The count's line and figures: a style, since React Native's line height is a size, not a ratio, and Uniwind does not hand `fontVariant` on. */
const useStyles = createStyles((t) => ({
  count: { lineHeight: t.font.size.caption, fontVariant: ["tabular-nums"] },
}));

/** +237 stays legible as the chip grows; past four digits it reads +10k. */
const short = (n: number) => (n > 9999 ? `${Math.floor(n / 1000)}k` : String(n));

/** The overlap and the start padding are a third of the face: the phone writes them as a style from the face's size (`ms-stack-*` and `ps-stack-*` are the web's structural utilities), as 1.2 did. */
const unstacked = (classes: string) => classes.split(" ").filter((c) => !/^(?:ms|ps)-stack-/.test(c)).join(" ");

/** A view's flex-shrink is 0 already: what the web's part states for a flex item is left out, as 1.2's phone parts never wrote it. */
const unshrunk = (classes: string) => classes.split(" ").filter((c) => c !== "shrink-0").join(" ");

/**
 * The phone's AvatarStack: the same props and parts as the web's, from the same spec through Uniwind. Not one accessible node: each face is read by its
 * own name, as on the web. With `onPress` the whole stack is one button (a 44pt target) that dims while pressed, and the faces fold into it.
 */
export function AvatarStack({ people, max = 3, total = 0, size = "sm", ground = "default", onPress, className, classNames, strings, style, testID, ...rest }: AvatarStackProps) {
  const { t } = useTheme();
  const s = useStyles();
  const str = useStrings("avatar-stack", strings);
  const press = usePress();
  // Nobody draws nothing: no ghost discs.
  if (people.length === 0) return null;
  const classes = avatarStack({ size, ground });
  const { "avatar-stack-face": faceExtra, "avatar-stack-more": moreExtra, "avatar-stack-count": countExtra } = classNames ?? {};
  const count = Math.max(total, people.length);
  // +N is everyone the faces do not show: a preview shorter than `max` draws fewer faces, and the rest are hidden.
  const hidden = count - Math.min(max, people.length);
  const side = t.size.avatar[size];
  const more = splitType(nativeClasses(unshrunk(unstacked(classes["avatar-stack-more"])), moreExtra));
  const faces = people.slice(0, max).map((p, i) => (
    // No presence and no agent sparkle at stack sizes: they would cover the next face.
    <Avatar key={i} name={p.name} identity={p.identity} src={p.src} size={size} className={nativeClasses(unstacked(classes["avatar-stack-face"]), faceExtra)} style={{ marginStart: -side / 3, zIndex: 6 - i }} />
  ));
  const chip =
    hidden > 0 ? (
      <View
        testID={partId(testID, "avatar-stack", "more")}
        {...slotProps("avatar-stack-more")}
        accessible
        accessibilityLabel={str("more", { hidden })}
        className={more.view}
        style={{ marginStart: -side / 3, paddingStart: side / 3 }}
      >
        <Text
          importantForAccessibility="no"
          {...slotProps("avatar-stack-count")}
          maxFontSizeMultiplier={fontScale.chrome}
          className={nativeClasses(more.text, countExtra)}
          style={s.count}
        >
          +{short(hidden)}
        </Text>
      </View>
    ) : null;
  if (onPress)
    return (
      <Pressable
        testID={partId(testID, "avatar-stack", "root")}
        {...slotProps("avatar-stack")}
        hitSlop={hitSlopTo(t.size.target.min, t.size.avatar[size])}
        {...rootProps(rest)}
        accessibilityRole="button"
        accessibilityLabel={rest.accessibilityLabel ?? str("people", { count })}
        onPress={() => onPress()}
        {...press.handlers}
        className={nativeClasses(pressable()["avatar-stack"], unstacked(classes["avatar-stack"]), className)}
        data-af-force={press.pressed ? "active" : press.focused ? "focus-visible" : undefined}
        style={[{ paddingStart: side / 3 }, press.focused ? shadowStyle(t, "focus") : undefined, style]}
      >
        {faces}
        {chip}
      </Pressable>
    );
  return (
    // Not one accessible node: each face is read by its own name, as on the web.
    <View
      testID={partId(testID, "avatar-stack", "root")}
      {...slotProps("avatar-stack")}
      role="group"
      accessibilityLabel={str("people", { count })}
      {...rootProps(rest)}
      className={nativeClasses(unstacked(classes["avatar-stack"]), className)}
      style={[{ paddingStart: side / 3 }, style]}
    >
      {faces}
      {chip}
    </View>
  );
}
