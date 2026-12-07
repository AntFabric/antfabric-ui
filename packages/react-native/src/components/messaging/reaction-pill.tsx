import { useState } from "react";
import { Image, Pressable, Text, View, type ViewStyle } from "react-native";
import { cap, defineVariants, reactionPillPhone, useControllable, usePending, useStrings, type KitStrings } from "@antfabric/ui-core";
import { useTheme } from "../../theme";
import { Icon } from "../../lib/icon";
import { hitSlopTo } from "../../lib/a11y";
import { withClassNames } from "../../lib/class-names";
import { PartClasses, slotProps } from "../../lib/part-classes";
import { rootProps, partId, type RootProps } from "../../lib/root-props";
import { fontScale } from "../../lib/type";
import { Enter } from "../../lib/motion";
import { usePress } from "../../lib/press";
import { nativeClasses, shadowStyle, splitType } from "../../lib/utils";

export type ReactionPillVariant = "reaction" | "add";

/** The part names a `classNames` entry is keyed by. */
export type ReactionPillSlot = keyof typeof reactionPillPhone.slots;

const reaction = defineVariants(reactionPillPhone, { merge: nativeClasses });

export interface ReactionPillProps extends RootProps {
  /** The glyph, or a custom emoji's `:shortcode:` (with `image`): what the pill draws and its accessibility label says. */
  emoji: string;
  /** A custom emoji's picture (a URL): drawn in the glyph's place. If it cannot be drawn, `emoji` is. */
  image?: string;
  /** How many people reacted. Server-owned; a pill at 0 is removed, never drawn. */
  count?: number;
  /** You are one of the reactors: the soft coral fill and edge. Sets accessibilityState.selected. */
  mine?: boolean;
  /** Who reacted, as one sentence. On a phone it is the Reactions sheet's job; kept for the same API. */
  reactors?: string;
  /** add is the smile-plus pill at the end of a reaction row that opens the emoji picker. */
  variant?: ReactionPillVariant;
  /** The message is still sending or failed: no server id to react to. */
  disabled?: boolean;
  /**
   * Called with `mine` as the tap leaves it: flipped (a reaction only). Given `mine` too, it reports the request: the pill is busy until
   * the app passes the new `mine` or `count` (or the returned promise settles), and never shows the reaction before then.
   */
  onMineChange?: (mine: boolean) => void | Promise<unknown>;
  /** The pill was tapped: a reaction flips `mine`, add opens the emoji picker. */
  onPress?: () => void;
  /** Opens the Reactions sheet: who reacted, per emoji. */
  onLongPress?: () => void;
  /** This pill's built-in text (its accessible name, the add pill's label) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["reaction-pill"]>;
  /** Classes per part (`reaction-pill-pill`, `reaction-pill-count`, …), merged over each part's own (through Uniwind). */
  classNames?: Partial<Record<ReactionPillSlot, string>>;
  /** Classes over the root, merged over its own (through Uniwind). */
  className?: string;
  style?: ViewStyle;
}

/** One emoji reaction under a message and how many people chose it, drawn from the web's spec through Uniwind; a long press opens the Reactions sheet. */
export function ReactionPill({ emoji, image, count = 1, mine: mineProp, variant = "reaction", disabled = false, onMineChange, onPress, onLongPress, strings, classNames, className, style, testID, ...rest }: ReactionPillProps) {
  const { t } = useTheme();
  const str = useStrings("reaction-pill", strings);
  const press = usePress({ disabled });
  const [on = false, setOn] = useControllable(mineProp, onMineChange);
  const mine = mineProp ?? false;
  // Controlled, a tap is a request: busy until the app answers with `mine` or `count`, which are the truth. Uncontrolled, a tap moves the
  // count with `mine` on its own.
  const controlled = mineProp !== undefined && onMineChange !== undefined;
  const { pending, run } = usePending([mineProp, count]);
  const toggle = () => {
    if (!controlled) {
      setOn(!on);
      onPress?.();
      return;
    }
    run(() => {
      const out = onMineChange?.(!on);
      onPress?.();
      return out;
    });
  };
  const n = count + (on === mine ? 0 : on ? 1 : -1);
  const add = variant === "add";
  // A picture that failed to load: the pill falls back to `emoji` (the `:shortcode:`) until it is given another.
  const [broken, setBroken] = useState<string>();
  const picture = image && image !== broken ? image : undefined;
  const c = withClassNames(reaction({ variant, mine: on && !add }), classNames);
  // One run of type in the body colour whoever reacted; yours is told by the fill and edge (the pill's own type classes go on its `Text`s).
  const pill = splitType(c["reaction-pill-pill"]);
  const force = press.pressed ? "active" : press.focused ? "focus-visible" : press.disabled ? "disabled" : undefined;

  return (
    <View testID={partId(testID, "reaction-pill", "root")} {...slotProps("reaction-pill")} {...rootProps(rest)} className={nativeClasses(c["reaction-pill"], className)} style={style}>
      {!add && n > 0 ? (
        <Enter motion="pop">
          <Pressable
            testID={partId(testID, "reaction-pill", "pill")}
            {...slotProps("reaction-pill-pill")}
            hitSlop={hitSlopTo(t.size.target.min, t.size.control.iconSm, 0)}
            accessibilityRole="button"
            accessibilityLabel={str("labelPhone", { emoji, count: n, mine: on ? str("youReacted") : "" })}
            accessibilityState={{ disabled: press.disabled, selected: on, busy: pending }}
            disabled={press.disabled || pending}
            onPress={() => toggle()}
            onLongPress={() => onLongPress?.()}
            {...press.handlers}
            className={pill.view}
            data-af-force={force}
            style={press.focused ? shadowStyle(t, "focus") : undefined}
          >
            {picture ? (
              <Image
                testID={partId(testID, "reaction-pill", "image")}
                {...slotProps("reaction-pill-image")}
                source={{ uri: picture }}
                resizeMode="contain"
                accessibilityIgnoresInvertColors
                onError={() => setBroken(picture)}
                className={c["reaction-pill-image"]}
              />
            ) : (
              <Text testID={partId(testID, "reaction-pill", "emoji")} {...slotProps("reaction-pill-emoji")} maxFontSizeMultiplier={fontScale.chrome} className={nativeClasses(pill.text, c["reaction-pill-emoji"])}>
                {emoji}
              </Text>
            )}
            <Text
              testID={partId(testID, "reaction-pill", "count")}
              {...slotProps("reaction-pill-count")}
              maxFontSizeMultiplier={fontScale.chrome}
              className={nativeClasses(pill.text, c["reaction-pill-count"])}
              style={{ fontVariant: ["tabular-nums"] }}
            >
              {cap(n, 999)}
            </Text>
          </Pressable>
        </Enter>
      ) : null}
      {add ? (
        <Pressable
          testID={partId(testID, "reaction-pill", "pill")}
          {...slotProps("reaction-pill-pill")}
          hitSlop={hitSlopTo(t.size.target.min, t.size.control.iconSm, t.size.control.iconSm)}
          accessibilityRole="button"
          accessibilityLabel={str("add")}
          accessibilityState={{ disabled: press.disabled }}
          disabled={press.disabled}
          onPress={() => onPress?.()}
          {...press.handlers}
          className={pill.view}
          data-af-force={force}
          style={press.focused ? shadowStyle(t, "focus") : undefined}
        >
          <PartClasses.Provider value={{ icon: { slot: "reaction-pill-icon", className: c["reaction-pill-icon"], colorClassName: pill.text, force, testID: partId(testID, "reaction-pill", "icon") } }}>
            <Icon name="smile-plus" />
          </PartClasses.Provider>
        </Pressable>
      ) : null}
    </View>
  );
}
