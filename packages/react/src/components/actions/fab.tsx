import type { ComponentProps, CSSProperties } from "react";
import { defineVariants, fabGlass, fabSpec, useForcedState } from "@antfabric/ui-core";
import { usePlatform } from "../../platform";
import { t } from "../../tokens";
import { Icon, type IconName } from "../../lib/icon";
import { PartClasses } from "../../lib/part-classes";
import { cn } from "../../lib/utils";

export type FabVariant = "ink" | "tint" | "raised";

const fab = defineVariants(fabSpec, { merge: cn });
const glassClasses = defineVariants(fabGlass, { merge: cn });

/** A forced state by the name the variants match (`hover:`, `active:`, `focus-visible:`, `disabled:` also match `[data-af-force~=…]`). */
const FORCE = { hover: "hover", pressed: "active", focus: "focus-visible", disabled: "disabled" } as const;

export interface FabProps extends Omit<ComponentProps<"button">, "onClick"> {
  /** ink is the inverse-surface disc, a product's primary action. tint is the brand-tint disc, the one prominent action. raised is the card-filled disc with a hairline and the float shadow. */
  variant?: FabVariant;
  icon: IconName;
  /** The accessible name, and the tooltip. Never optional — the disc has no text. */
  label: string;
  /** An image drawn instead of the icon — a brand mark (32px) on the tint disc. */
  src?: string;
  disabled?: boolean;
  /** The press: a click, Enter or Space. */
  onClick?: () => void;
  /** Classes over the disc, merged over its own. */
  className?: string;
  style?: CSSProperties;
}

/**
 * A disc that floats over a screen for its one standing action: one `<button>` named by `label` (its tooltip too), from `fabSpec`. On macOS 26 ink and
 * raised are glass discs with ink glyphs; the tint disc stays tinted, the one prominent action. The caller only positions it.
 *
 *   <Fab variant="raised" icon="circle-help" label="What can this do?" onClick={openHelp} />
 */
export function Fab({ variant = "ink", icon, label, src = "", disabled = false, onClick, className, style, ...props }: FabProps) {
  const { glass } = usePlatform();
  // A catalogue or a check forcing a state (`ForceState`) forces it on the first control below it only: this one writes it on itself when it is that one.
  const forced = useForcedState();
  // macOS 26: ink and raised become glass discs with ink glyphs; the tint disc stays tinted.
  const isGlass = glass && variant !== "tint";
  const classes = fab({ variant });
  const { fab: rootClass, "fab-icon": iconClass } = classes;
  return (
    <button
      type="button"
      data-slot="fab"
      data-af-press
      data-af-force={forced ? FORCE[forced] : undefined}
      aria-label={label}
      title={label}
      // A forced disabled state is a really disabled button, as 1.2 drew it (the phone's `usePress` does the same).
      disabled={disabled || forced === "disabled"}
      onClick={() => onClick?.()}
      {...props}
      className={cn(rootClass, isGlass && glassClasses({ variant }).fab, className)}
      style={style}
    >
      {src ? (
        // The brand mark: the kit's own 32 (no example draws it, so it names no part).
        <img src={src} alt="" style={{ width: t.fab.markSize, height: t.fab.markSize, display: "block", flexShrink: 0 }} />
      ) : (
        <PartClasses.Provider value={{ icon: { slot: "fab-icon", className: iconClass } }}>
          <Icon name={icon} />
        </PartClasses.Provider>
      )}
    </button>
  );
}
