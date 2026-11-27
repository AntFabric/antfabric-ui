import { Children, type ReactNode } from "react";
import { I18nManager, Pressable, Text, View, type ViewStyle } from "react-native";
import { cap, chipSpec, defineVariants, textOf, useControllable, useStrings, type KitStrings } from "@antfabric/ui-core";
import { useTheme } from "../../theme";
import { hitSlopTo } from "../../lib/a11y";
import { phoneClasses } from "../../lib/choice";
import { Icon } from "../../lib/icon";
import { PartClasses, slotProps } from "../../lib/part-classes";
import { usePress } from "../../lib/press";
import { partId, rootProps, type RootProps } from "../../lib/root-props";
import { fontScale } from "../../lib/type";
import { nativeClasses, splitType } from "../../lib/utils";

export type ChipVariant = "filter" | "suggestion" | "object";
export type ChipColor = "ink" | "indigo" | "green" | "ochre" | "red" | "agent";

/** The web's spec, as the phone applies it (`nativeClasses`: what a view already is left out). */
const chip = defineVariants(chipSpec, { merge: nativeClasses });

/** The parts a product styles through `classNames`, by the `data-slot` each draws. */
export type ChipSlot = "chip-main" | "chip-icon" | "chip-count" | "chip-dot" | "chip-remove" | "chip-remove-icon";

/** The label's line: one line, at 1.2× its size so a label grown by Dynamic Type keeps its line. It names no part (the web's `LABEL`). */
const LABEL = "shrink leading-[1.2]";

/** What a view does not say on a phone: the fill a button's reset restates, the web's `h-control-md`, what a button inherits from its row (type, ink, corner) and the shrink a plain view already has (the ✕'s `shrink-0` is a web flexbox default there). */
const bare = (classes: string, drop: string[] = []) =>
  nativeClasses(phoneClasses(classes))
    .split(" ")
    .filter((c) => c && c !== "[background:none]" && !/^h-/.test(c) && !/inherit\]?$/.test(c) && !drop.includes(c))
    .join(" ");

/** `nativeID`, the accessibility label and hint, and `ref` name the chip's button; `testID` and `style` stay on the root. */
export interface ChipProps extends RootProps {
  /** The content, in order: an `<Icon>` before the words, then the words (one line, truncated). */
  children?: ReactNode;
  /** The chip's accessible name. Left out, it is the words in `children`; a chip of an icon alone needs one. */
  label?: string;
  /** filter narrows what you are looking at. suggestion is a prompt under the composer. object is a saved thing (a project, a saved search) and is the only chip allowed the brand colour. */
  variant?: ChipVariant;
  /** filter: the chosen filter — ink fill. suggestion: the highlighted prompt, never the brand colour. */
  selected?: boolean;
  /** How many are in there — a quiet number after the label, never a brand-coloured badge. 0 draws nothing unless `showZero`. */
  count?: number;
  /** Draws a count of 0 too ("DMs 0"), for a row where nothing in it is an answer. Off, 0 draws nothing. */
  showZero?: boolean;
  /** A colour marker before the words, an identity colour (the palette for a person's or thing's colour). The words still say the meaning. */
  color?: ChipColor;
  /** Adds a ✕ with its own label ("Remove From: Sam Lee") as a second target. */
  removable?: boolean;
  /** The chip has been removed and draws nothing. The ✕ only reports `onRemove`: the app drops the chip from its list, or sets this. */
  removed?: boolean;
  disabled?: boolean;
  /** filter: called with `selected` as the tap leaves it, flipped. A suggestion or object chip never changes `selected` itself. */
  onSelectedChange?: (selected: boolean) => void;
  /** The chip was tapped. Its `selected` changes through `onSelectedChange`. */
  onPress?: () => void;
  onRemove?: () => void;
  /** This chip's built-in text (the ✕'s label, the count in its name) over the tree's and the English defaults. */
  strings?: Partial<KitStrings["chip"]>;
  /** Classes over the chip's root, merged over its own (through Uniwind). */
  className?: string;
  /** Classes per part, by `data-slot` (chip-main, chip-icon, chip-count, chip-dot, chip-remove, chip-remove-icon), merged over each part's own. */
  classNames?: Partial<Record<ChipSlot, string>>;
  style?: ViewStyle;
}

/**
 * The phone's Chip: the same props as the web's, drawn from the same spec through Uniwind. Two sibling Pressables, the chip and its ✕, each reaching
 * 44pt by `hitSlop` (the root takes both slops, as iOS drops a touch outside a parent's bounds before asking its children). React Native has no
 * inherited type, so the root's type classes go on the label and the count (`splitType`) and its ink on the icons (`PartClasses`).
 */
export function Chip({
  children,
  label,
  variant = "filter",
  selected,
  count,
  showZero = false,
  color,
  removable = false,
  removed = false,
  disabled = false,
  onSelectedChange,
  onPress,
  onRemove,
  strings,
  className,
  classNames,
  style,
  testID,
  ...rest
}: ChipProps) {
  const { t } = useTheme();
  const str = useStrings("chip", strings);
  const press = usePress({ disabled });
  const x = usePress({ disabled });
  const [on = false, setOn] = useControllable(selected, onSelectedChange);
  const pressing = press.pressed || x.pressed;
  const base = chip({ variant, selected: on, removable, disabled: press.disabled, color });
  const merged = (slot: keyof typeof base) => nativeClasses(base[slot], classNames?.[slot as ChipSlot]);
  const { chip: rootSpec, "chip-main": mainSpec, "chip-icon": iconClass, "chip-count": countSpec, "chip-dot": dotSpec, "chip-remove": removeSpec, "chip-remove-icon": removeIconClass } = {
    chip: merged("chip"),
    "chip-main": merged("chip-main"),
    "chip-icon": merged("chip-icon"),
    "chip-count": merged("chip-count"),
    "chip-dot": merged("chip-dot"),
    "chip-remove": merged("chip-remove"),
    "chip-remove-icon": merged("chip-remove-icon"),
  };
  // A phone has no hover. A press washes an unchosen chip (`active:` in the spec's `selected: false` classes); a chosen one keeps its fill and only bounces.
  const rootClass = splitType(bare(rootSpec));
  const force = pressing ? "active" : undefined;
  const inkForce = x.focused ? "focus-visible" : force;
  if (removed) return null;
  const name = label ?? textOf(children);
  const shown = count !== undefined && (count > 0 || (showZero && count === 0));
  // Focus draws the ring on the root, whichever target has it; a suggestion keeps its hairline under it (the recipe's `halo`, then the ring).
  const ring = press.focused || x.focused;
  const shadow: ViewStyle | undefined = ring
    ? { boxShadow: variant === "suggestion" ? `${t.elevation.shadow.hairline}, ${t.elevation.shadow.focus}` : t.elevation.shadow.focus }
    : variant === "suggestion"
      ? { boxShadow: t.elevation.shadow.hairline }
      : undefined;
  const drawn = t.chip.height;
  const mainSlop = hitSlopTo(t.size.target.min, drawn);
  const removeSlop = removable ? hitSlopTo(t.size.target.min, t.chip.removeSize, t.chip.removeSize) : undefined;
  // iOS drops a touch outside a parent's bounds before asking its children, so the root, as tall as the chip, takes their slop too: the
  // chip's above and below, and the ✕'s past the end edge.
  const end = removeSlop?.right ?? 0;
  const rootSlop = mainSlop || end ? { top: mainSlop?.top ?? 0, bottom: mainSlop?.bottom ?? 0, left: I18nManager.isRTL ? end : 0, right: I18nManager.isRTL ? 0 : end } : undefined;
  const labelClass = nativeClasses(rootClass.text, LABEL);
  return (
    <View
      testID={partId(testID, "chip", "root")}
      {...slotProps("chip")}
      hitSlop={rootSlop}
      className={nativeClasses(rootClass.view, className)}
      data-af-force={force}
      // The class sets the phone's height; the floor (`mobile:min-h-8.25`) is what a label grown by Dynamic Type stands on, so the style lets the height go, as 1.2's did.
      style={[shadow, { height: undefined }, style]}
    >
      <Pressable
        testID={partId(testID, "chip", "main")}
        {...slotProps("chip-main")}
        accessibilityRole={variant === "filter" ? "togglebutton" : "button"}
        accessibilityLabel={name ? (shown ? str("labelWithCount", { label: name, count: count as number }) : name) : undefined}
        accessibilityState={{ disabled: press.disabled, checked: variant === "filter" ? on : undefined }}
        disabled={press.disabled}
        hitSlop={mainSlop}
        onPress={() => {
          // Only a filter toggles: a suggestion's or an object's `selected` is the app's highlight, never left on by a tap.
          if (variant === "filter") setOn(!on);
          onPress?.();
        }}
        {...rootProps(rest)}
        {...press.handlers}
        className={bare(mainSpec)}
      >
        {color ? <View testID={partId(testID, "chip", "dot")} {...slotProps("chip-dot")} className={bare(dotSpec)} /> : null}
        <PartClasses.Provider value={{ icon: { slot: "chip-icon", className: iconClass, colorClassName: rootClass.text, force, testID: partId(testID, "chip", "icon") } }}>
          {Children.map(children, (child) =>
            typeof child === "string" || typeof child === "number" ? (
              <Text numberOfLines={1} maxFontSizeMultiplier={fontScale.control} className={labelClass}>
                {child}
              </Text>
            ) : (
              child
            ),
          )}
        </PartClasses.Provider>
        {shown ? (
          <Text testID={partId(testID, "chip", "count")} {...slotProps("chip-count")} aria-hidden maxFontSizeMultiplier={fontScale.control} className={nativeClasses(rootClass.text, bare(countSpec))}>
            {cap(count as number, 99)}
          </Text>
        ) : null}
      </Pressable>
      {removable ? (
        <Pressable
          testID={partId(testID, "chip", "remove")}
          {...slotProps("chip-remove")}
          accessibilityRole="button"
          accessibilityLabel={str("remove", { label: name })}
          accessibilityState={{ disabled: x.disabled }}
          disabled={x.disabled}
          hitSlop={removeSlop}
          // The ✕ only reports: the chip stays until the app drops it.
          onPress={() => onRemove?.()}
          {...x.handlers}
          className={bare(removeSpec, ["shrink-0"])}
          data-af-force={x.focused ? "focus-visible" : undefined}
          style={x.focused ? { boxShadow: t.elevation.shadow.focus } : undefined}
        >
          <PartClasses.Provider value={{ icon: { slot: "chip-remove-icon", className: removeIconClass, colorClassName: rootClass.text, force: inkForce, testID: partId(testID, "chip", "removeIcon") } }}>
            <Icon name="x" />
          </PartClasses.Provider>
        </Pressable>
      ) : null}
    </View>
  );
}
