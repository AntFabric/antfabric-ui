/**
 * The 1.2 Fab, kept as the 1.2 pressable the `styles` proofs (`check.tsx` styles proof, `rerender.tsx` styles on the web) are drawn on: the kit's Fab is
 * class-styled since 2.0, so the inline-styled original lives here, unchanged but for its import paths and its name. Not exported by any kit.
 */
import type { CSSProperties } from "react";
import { legacyFab } from "./legacy-fab-recipe";
import { usePlatform } from "../../../../packages/react/src/platform";
import { t } from "../../../../packages/react/src/tokens";
import { Icon, type IconName } from "../../../../packages/react/src/lib/icon";
import { useInteraction } from "../../../../packages/react/src/lib/interaction";
import { partStyle, useRecipe, type PartStyles } from "../../../../packages/react/src/lib/recipe";
import { rootProps, type RootProps } from "../../../../packages/react/src/lib/root-props";
import { css, glass, pressable } from "../../../../packages/react/src/lib/style";

export type FabVariant = "ink" | "tint" | "raised";

export interface LegacyFabProps extends RootProps<HTMLButtonElement> {
  /** ink is the inverse-surface disc, a product's primary action. tint is the brand-tint disc, the one prominent action. raised is the card-filled disc with a hairline and the float shadow. */
  variant?: FabVariant;
  icon: IconName;
  /** The accessible name, and the tooltip. Never optional — the disc has no text. */
  label: string;
  /** An image drawn instead of the icon — a brand mark (32px) on the tint disc. */
  src?: string;
  disabled?: boolean;
  onPress?: () => void;
  /** Per-part styles over the theme: `{ root: {…}, icon: {…} }`. */
  styles?: Partial<Record<"root" | "disc" | "icon", CSSProperties>>;
  style?: CSSProperties;
}

/** The layout and the motion no token decides; what the tokens decide (size, fill, edge, shadow) is the recipe's. */
const root: CSSProperties = {
  ...pressable,
  flexShrink: 0,
  alignItems: "center",
  justifyContent: "center",
  borderStyle: "solid",
  borderWidth: 0,
  borderColor: "transparent",
  transition: `background ${t.motion.duration.base} ${t.motion.easing.standard}, color ${t.motion.duration.base}, transform ${t.motion.duration.fast} ${t.motion.easing.out}`,
};

export function LegacyFab({ variant = "ink", icon, label, src = "", disabled = false, onPress, styles, style, ...rest }: LegacyFabProps) {
  const { glass: glassOn } = usePlatform();
  const ui = useInteraction({ disabled });
  // macOS 26: ink and raised become glass discs with ink glyphs; the tint disc stays tinted, the one prominent action.
  const isGlass = glassOn && variant !== "tint";
  // Glass keeps its material under the pointer, and swells under a press instead of changing fill.
  const r = useRecipe(legacyFab, {
    variants: { variant },
    state: { hover: ui.hovered && !isGlass, pressed: ui.pressed && !isGlass, focus: ui.focused, disabled: ui.disabled },
    styles,
  });
  return (
    <button
      type="button"
      data-af-part="root"
      data-af-press
      aria-label={label}
      title={label}
      disabled={ui.disabled}
      onClick={() => onPress?.()}
      {...ui.handlers}
      {...rootProps(rest)}
      style={css(
        root,
        partStyle(
          r,
          "root",
          isGlass && css(glass("glass"), { color: t.color.text.strong }),
          ui.pressed && isGlass && { transform: "scale(1.06)" },
          ui.focused && isGlass && { boxShadow: `${t.elevation.shadow.glass}, ${t.elevation.shadow.focus}` },
          ui.disabled && { cursor: "not-allowed" },
        ),
        style,
      )}
    >
      {src ? <img src={src} alt="" style={{ width: t.fab.markSize, height: t.fab.markSize, display: "block", flexShrink: 0 }} /> : <Icon part="icon" name={icon} size={r.icon.width} style={r.icon} />}
    </button>
  );
}
