/**
 * The 1.2 Button, kept as the reference the class pipeline's proofs (`proofs.tsx`) are held to: the kit's Button is class-styled since 2.0,
 * so the inline-styled original lives here, unchanged but for its import paths, its name and its `styles` prop (gone with the 1.2 recipe engine,
 * whose Button part is kept privately in `legacy-recipe/`). Not exported by any kit. `BUTTON_12_DOCS` is its
 * docs' props, what the fixtures' variant spec is compared with.
 */
import { useEffect, type CSSProperties } from "react";
import { formatShortcut, useDirection, useStrings, type KitStrings } from "@antfabric/ui-core";
import { usePlatform } from "../../../../packages/react/src/platform";
import { t } from "../../../../packages/react/src/tokens";
import { announce } from "../../../../packages/react/src/lib/announce";
import { Icon, Spinner, type IconName } from "../../../../packages/react/src/lib/icon";
import { useInteraction } from "../../../../packages/react/src/lib/interaction";
import { button as buttonRecipe } from "./legacy-recipe/button";
import { partStyle, useRecipe } from "./legacy-recipe/react";
import { rootProps, type RootProps } from "../../../../packages/react/src/lib/root-props";
import { css, pressable, rtl, text, truncate } from "../../../../packages/react/src/lib/style";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "soft" | "ink" | "destructive";
export type ButtonSize = "sm" | "md" | "lg";
export type ButtonType = "button" | "submit" | "reset";

export interface Button12Props extends RootProps<HTMLButtonElement> {
  label: string;
  /** primary is the brand fill — one per view. destructive is for an action that cannot be undone. */
  variant?: ButtonVariant;
  size?: ButtonSize;
  iconLeading?: IconName;
  iconTrailing?: IconName;
  /** Shows a spinner in place of the leading icon and blocks presses. The label stays, so the width does not change. */
  loading?: boolean;
  disabled?: boolean;
  /** What the button does inside a form: `submit` sends it, `reset` clears it, `button` (the default) does neither. */
  type?: ButtonType;
  /** Stretches to its container. */
  full?: boolean;
  /** A keyboard hint drawn after the label, written once as `Mod+Enter`; each OS gets its own glyphs. */
  shortcut?: string;
  onPress?: () => void;
  /** Overrides the built-in text for this instance. */
  strings?: Partial<KitStrings["button"]>;
  style?: CSSProperties;
}

/** The layout and the motion no token decides; what the tokens decide is the recipe's. */
const root: CSSProperties = {
  ...pressable,
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "center",
  alignSelf: "flex-start",
  transition: `background ${t.motion.duration.fast} ${t.motion.easing.standard}, color ${t.motion.duration.fast}, transform ${t.motion.duration.fast}`,
};

export function Button12({
  label,
  variant = "primary",
  size = "md",
  iconLeading,
  iconTrailing,
  loading = false,
  disabled = false,
  type = "button",
  full = false,
  shortcut,
  onPress,
  strings,
  style,
  ...rest
}: Button12Props) {
  const s = useStrings("button", strings);
  const { shortcutOs } = usePlatform();
  const dir = useDirection();
  const ui = useInteraction({ disabled: disabled || loading });
  // A loading button is blocked but not greyed: the spinner already says why.
  const r = useRecipe(buttonRecipe, { variants: { variant, size }, state: { hover: ui.hovered, pressed: ui.pressed, focus: ui.focused, disabled: ui.disabled && !loading } });
  // The wait is said once, when it starts; the spinner is hidden, as the button's own name and `aria-busy` carry the state.
  const loadingSaid = s("loading");
  useEffect(() => {
    if (loading) announce(loadingSaid);
  }, [loading, loadingSaid]);
  return (
    <button
      type={type}
      data-af-part="root"
      data-af-press
      // Loading keeps focus: only a real `disabled` takes the button out of the tab order.
      disabled={disabled}
      aria-disabled={loading || undefined}
      aria-busy={loading || undefined}
      onClick={(e) => {
        if (loading) {
          e.preventDefault();
          return;
        }
        onPress?.();
      }}
      {...ui.handlers}
      {...rootProps(rest)}
      style={css(root, partStyle(r, "root", full && { alignSelf: "stretch", width: "100%" }, ui.disabled && { cursor: loading ? "progress" : "not-allowed" }), style)}
    >
      {loading && <Spinner part="spinner" decorative style={r.spinner} />}
      {iconLeading && !loading && <Icon part="icon" name={iconLeading} style={r.icon} />}
      <span style={css(text, truncate(1), { lineHeight: 1.2 })}>{label}</span>
      {iconTrailing && <Icon part="icon" name={iconTrailing} style={r.icon} />}
      {shortcut && (
        <span data-af-part="shortcut" style={css(text, partStyle(r, "shortcut", rtl({ marginLeft: t.space["3xs"], letterSpacing: "0.02em" }, dir)))}>
          {formatShortcut(shortcut, shortcutOs)}
        </span>
      )}
    </button>
  );
}

/** The 1.2 Button's documented props (`packages/docs/src/components/actions/button.ts` before 2.0), for the variants proof. */
export const BUTTON_12_DOCS = {
  props: {
    label: { type: "string" },
    variant: { type: "enum", options: ["primary", "secondary", "ghost", "soft", "ink", "destructive"] },
    size: { type: "enum", options: ["sm", "md", "lg"] },
    iconLeading: { type: "icon" },
    iconTrailing: { type: "icon" },
    loading: { type: "boolean" },
    disabled: { type: "boolean" },
    full: { type: "boolean" },
    shortcut: { type: "string" },
    type: { type: "enum", options: ["button", "submit", "reset"] },
    onPress: { type: "event" },
  },
};
