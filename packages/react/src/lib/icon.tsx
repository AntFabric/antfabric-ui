import type { ComponentType, CSSProperties } from "react";
import type { IconName } from "@antfabric/ui-core";
import { t } from "../tokens";
import { iconFor } from "./icons";
import { useChildPart } from "./part-classes";
import { cn } from "./utils";

/** A lucide icon name in kebab case (`"trash-2"`, `"chevron-right"`), or the icon component itself (`Trash2` from `lucide-react`). */
export type { IconComponent, IconName } from "@antfabric/ui-core";

type Glyph = ComponentType<{ "aria-hidden"?: boolean; "data-af-part"?: string; "data-slot"?: string; className?: string; style?: CSSProperties }>;

export interface IconProps {
  name: IconName;
  /** A length: a token (`t.size.icon.md`) or px. Defaults to the platform's medium icon. */
  size?: string | number;
  color?: string;
  /** Defaults to the platform's weight. Small glyphs on a fill (a tick in a box) are drawn heavier. */
  strokeWidth?: number | string;
  /** The recipe part this icon draws (`data-af-part`), when it is one. */
  part?: string;
  /** Classes on the glyph. Inside a 2.0 component (a Button's child) the component's own come first and size it; `size` then only when given. */
  className?: string;
  style?: CSSProperties;
}

/**
 * A lucide icon by name or as a component, sized and stroked by the platform's tokens. A name is drawn from the kit's registry (the icons
 * the kit draws itself, and whatever the app adds with `registerIcons`), so the props API is the same as the phone kit's, where the same
 * name picks the lucide-react-native icon. A name nobody registered draws an empty box of the icon's size.
 */
export function Icon({ name, size, color, strokeWidth = t.size.stroke.default, part, className, style }: IconProps) {
  const Glyph = (typeof name === "string" ? iconFor(name) : name) as Glyph | null;
  // Inside a 2.0 component the icon is its part: the slot it names and the classes that size it (`block shrink-0 size-icon-md` in a Button).
  const within = useChildPart("icon");
  const classes = within || className ? cn(within?.className, className) : undefined;
  const box: CSSProperties = classes
    ? { ...(size !== undefined && { width: size, height: size }), color, strokeWidth, ...style }
    : { width: size ?? t.size.icon.default, height: size ?? t.size.icon.default, flexShrink: 0, display: "block", color, strokeWidth, ...style };
  if (!Glyph) return <span aria-hidden data-af-missing-icon={name as string} data-af-part={part} data-slot={within?.slot} className={classes} style={{ ...box, display: "inline-block" }} />;
  return <Glyph aria-hidden data-af-part={part} data-slot={within?.slot} className={classes} style={box} />;
}

/**
 * The loading spinner: a quarter arc over a faint ring, in the current colour. A spinner inside a control that already says it is busy
 * (a loading Button, whose name and `aria-busy` carry it) is `decorative`: hidden from assistive tech, so the wait is not read twice.
 */
export function Spinner({ size = t.size.icon.default, label = "Loading", decorative = false, part, style }: { size?: string | number; label?: string; decorative?: boolean; part?: string; style?: CSSProperties }) {
  const a11y = decorative ? { "aria-hidden": true } : { role: "progressbar", "aria-label": label };
  // Inside a 2.0 component the spinner is its part, laid out and sized by the component's classes (a loading Button's `button-spinner`).
  const within = useChildPart("spinner");
  return (
    <span {...a11y} data-af-part={part} data-slot={within?.slot} className={within?.className} style={within ? style : { display: "inline-flex", width: size, height: size, flexShrink: 0, ...style }}>
      <svg viewBox="0 0 24 24" fill="none" data-af-spinner style={{ width: "100%", height: "100%", animation: "af-spin .8s linear infinite" }}>
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2.5" opacity=".25" />
        <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    </span>
  );
}
