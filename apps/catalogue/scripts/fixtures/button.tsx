/**
 * Web fixtures for the check's class pipeline (promoted from the P0 spike, `reports/spikes/cascade.md`): the 1.2 Button's markup drawn with
 * Tailwind classes instead of inline styles. Not kit components; `proofs.tsx` draws them to prove each mechanism passes what it should and
 * fails what it should.
 *
 * - `ExactButton`: the spike's "exact" flavour. Idiomatic utilities where Tailwind emits the declaration 1.2 writes, an arbitrary property
 *   (`[background:…]`) where 1.2 writes a shorthand no utility emits. Hashes under today's `normalise()` exactly as the 1.2 Button does.
 *   `broken` draws the primary fill with the card's: the failing case.
 * - `ClassButton`: how a 2.0 author writes it. A `defineVariants` spec (`buttonVariants`), `cn()`, `data-slot` on each part, `className` on the
 *   root and `classNames` per slot. Its `~look` equals the 1.2 Button's under the lenient rules. The failing cases: `easing="tailwind"` (Tailwind's
 *   transition utilities: every property eased, a real visual change the look catches), `merge="join"` (no tailwind-merge: the className probe
 *   catches a part's class losing to the kit's), `focusRing={false}` (the focus check catches a control that draws nothing when focused).
 */
import type { ComponentType } from "react";
import { formatShortcut, type IconName } from "@antfabric/ui-core";
import { usePlatform } from "../../../../packages/react/src/platform";
import { iconFor } from "../../../../packages/react/src/lib/icons";
import { cn, join } from "./cn";
import { defineVariants } from "../../../../packages/core/src/variants";

type Variant = "primary" | "secondary" | "ghost" | "soft" | "ink" | "destructive";
type Size = "sm" | "md" | "lg";
export type ButtonSlot = "root" | "icon" | "shortcut";

/** `pressable` from lib/style.ts, as utilities (the button resets). */
const PRESSABLE = "flex flex-row box-border min-w-0 relative appearance-none border-solid m-0 p-0 [font-style:inherit] leading-[inherit] [text-align:inherit] cursor-pointer";
/** `text` and `truncate(1)` from lib/style.ts. */
const TEXT = "block box-border m-0 min-w-0 wrap-anywhere";

export const buttonVariants = defineVariants({
  slots: {
    root: `${PRESSABLE} no-underline items-center justify-center font-sans font-semibold rounded-pill transition-control focus-visible:shadow-focus disabled:opacity-disabled disabled:cursor-not-allowed`,
    icon: "shrink-0 block stroke-default",
    shortcut: `${TEXT} text-caption font-medium opacity-secondary ms-3xs tracking-hint`,
  },
  variants: {
    variant: {
      primary: { root: "border-0 border-transparent bg-brand text-on-brand hover:bg-brand-hover active:bg-brand-pressed" },
      secondary: { root: "bg-card text-strong border-hairline border-border-muted hover:bg-hover active:bg-selected" },
      ghost: { root: "border-0 border-transparent bg-transparent text-body hover:bg-hover active:bg-selected" },
      soft: { root: "border-0 border-transparent bg-brand-soft text-on-brand-soft hover:bg-brand-soft-hover active:bg-brand-soft-hover" },
      ink: { root: "border-0 border-transparent bg-inverse text-on-inverse hover:bg-brand hover:text-on-brand active:bg-brand-pressed active:text-on-brand" },
      destructive: { root: "border-0 border-transparent bg-danger text-on-danger hover:bg-danger-hover active:bg-danger-hover" },
    },
    size: {
      sm: { root: "h-control-xs px-md text-btn-sm leading-[inherit] gap-2xs", icon: "size-btn-icon-sm" },
      md: { root: "h-control-md px-lg text-btn-md leading-[inherit] gap-xs", icon: "size-btn-icon-md" },
      lg: { root: "h-control-xl px-xl text-btn-lg leading-[inherit] gap-xs", icon: "size-btn-icon-lg" },
    },
    full: { true: { root: "self-stretch w-full" }, false: { root: "self-start" } },
  },
  defaultVariants: { variant: "primary", size: "md", full: false },
});

export interface ClassButtonProps {
  label: string;
  variant?: Variant;
  size?: Size;
  iconLeading?: IconName;
  iconTrailing?: IconName;
  disabled?: boolean;
  full?: boolean;
  shortcut?: string;
  className?: string;
  classNames?: Partial<Record<ButtonSlot, string>>;
  /** Failing cases: no tailwind-merge; Tailwind's own transition utilities; no focus style. */
  merge?: "cn" | "join";
  easing?: "kit" | "tailwind";
  focusRing?: boolean;
}

type Glyph = ComponentType<{ "aria-hidden"?: boolean; "data-slot"?: string; "data-af-part"?: string; className?: string }>;
const glyph = (name: IconName) => (typeof name === "string" ? iconFor(name) : name) as Glyph;

export function ClassButton({ label, variant = "primary", size = "md", iconLeading, iconTrailing, disabled = false, full = false, shortcut, className, classNames, merge = "cn", easing = "kit", focusRing = true }: ClassButtonProps) {
  const { shortcutOs } = usePlatform();
  const m = merge === "cn" ? cn : join;
  const s = buttonVariants({ variant, size, full });
  let root = s.root;
  if (easing === "tailwind") root = root.replace("transition-control", "transition-[background,color,transform] duration-fast ease-standard");
  if (!focusRing) root = root.replace("focus-visible:shadow-focus", "");
  const Leading = iconLeading ? glyph(iconLeading) : null;
  const Trailing = iconTrailing ? glyph(iconTrailing) : null;
  return (
    <button type="button" data-slot="root" data-af-press disabled={disabled} className={m(root, classNames?.root, className)}>
      {Leading && <Leading aria-hidden data-slot="icon" className={m(s.icon, classNames?.icon)} />}
      <span className={`${TEXT} truncate leading-tight`}>{label}</span>
      {Trailing && <Trailing aria-hidden data-slot="icon" className={m(s.icon, classNames?.icon)} />}
      {shortcut && (
        <span data-slot="shortcut" className={m(s.shortcut, classNames?.shortcut)}>
          {formatShortcut(shortcut, shortcutOs)}
        </span>
      )}
    </button>
  );
}

// The spike's exact flavour: written out in full so a class scanner (and Tailwind's own) sees every candidate.
const VARIANT_EXACT: Record<Variant, string> = {
  primary: "border-0 border-transparent [background:var(--af-color-background-brand-default)] text-on-brand hover:[background:var(--af-color-background-brand-hover)] active:[background:var(--af-color-background-brand-pressed)]",
  secondary: "[background:var(--af-color-background-card)] text-strong border-(length:--af-border-width-hairline) border-border-muted hover:[background:var(--af-color-background-hover)] active:[background:var(--af-color-background-selected)]",
  ghost: "border-0 border-transparent [background:transparent] text-body hover:[background:var(--af-color-background-hover)] active:[background:var(--af-color-background-selected)]",
  soft: "border-0 border-transparent [background:var(--af-color-background-brand-soft)] text-on-brand-soft hover:[background:var(--af-color-background-brand-soft-hover)] active:[background:var(--af-color-background-brand-soft-hover)]",
  ink: "border-0 border-transparent [background:var(--af-color-background-inverse)] text-on-inverse hover:[background:var(--af-color-background-brand-default)] hover:text-on-brand active:[background:var(--af-color-background-brand-pressed)] active:text-on-brand",
  destructive: "border-0 border-transparent [background:var(--af-color-background-danger-default)] text-on-danger hover:[background:var(--af-color-background-danger-hover)] active:[background:var(--af-color-background-danger-hover)]",
};
const SIZE_EXACT: Record<Size, string> = {
  sm: "h-control-xs px-md text-btn-sm gap-2xs",
  md: "h-control-md px-lg text-btn-md gap-xs",
  lg: "h-control-xl px-xl text-btn-lg gap-xs",
};
const ICON_EXACT: Record<Size, string> = { sm: "size-btn-icon-sm", md: "size-btn-icon-md", lg: "size-btn-icon-lg" };
const ROOT_EXACT = `${PRESSABLE} [text-decoration:none] items-center justify-center font-sans font-semibold rounded-pill [transition:background_var(--af-motion-duration-fast)_var(--af-motion-easing-standard),_color_var(--af-motion-duration-fast),_transform_var(--af-motion-duration-fast)] focus-visible:[box-shadow:var(--af-elevation-shadow-focus)] disabled:opacity-(--af-opacity-disabled) disabled:cursor-not-allowed`;

export interface ExactButtonProps {
  label: string;
  variant?: Variant;
  size?: Size;
  iconLeading?: IconName;
  iconTrailing?: IconName;
  disabled?: boolean;
  full?: boolean;
  shortcut?: string;
  /** The failing case: the primary fill drawn with the card's. */
  broken?: boolean;
}

export function ExactButton({ label, variant = "primary", size = "md", iconLeading, iconTrailing, disabled = false, full = false, shortcut, broken = false }: ExactButtonProps) {
  const { shortcutOs } = usePlatform();
  const fill = broken && variant === "primary" ? VARIANT_EXACT.primary.replace("[background:var(--af-color-background-brand-default)]", "[background:var(--af-color-background-card)]") : VARIANT_EXACT[variant];
  const root = [ROOT_EXACT, full ? "self-stretch w-full" : "self-start", SIZE_EXACT[size], fill].join(" ");
  const Leading = iconLeading ? glyph(iconLeading) : null;
  const Trailing = iconTrailing ? glyph(iconTrailing) : null;
  const icon = `${ICON_EXACT[size]} shrink-0 block stroke-(length:--af-size-stroke-default)`;
  return (
    <button type="button" data-af-part="root" data-af-press disabled={disabled} className={root}>
      {Leading && <Leading aria-hidden data-af-part="icon" className={icon} />}
      <span className={`${TEXT} truncate leading-[1.2]`}>{label}</span>
      {Trailing && <Trailing aria-hidden data-af-part="icon" className={icon} />}
      {shortcut && (
        <span data-af-part="shortcut" className={`${TEXT} text-caption font-medium opacity-(--af-opacity-secondary) ml-3xs tracking-[0.02em]`}>
          {formatShortcut(shortcut, shortcutOs)}
        </span>
      )}
    </button>
  );
}
