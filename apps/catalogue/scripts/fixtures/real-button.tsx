/**
 * A fixture written in the kit's real 2.0 vocabulary (`packages/core/theme.css`, merged with `packages/core/src/tw-merge-config.ts`), so the
 * proofs also run against the entry the kit's components will use: `bg-primary` resolves through `--primary` to the 1.2 brand token per
 * platform, the forced states match `[data-af-force~="hover" | "active" | "focus-visible"]`, and `cn()` merges with the generated config.
 * Not the 2.0 Button (that is the pilot's), and not compared with 1.2: the real vocabulary has no names yet for the Button's own sizes.
 */
import type { ComponentType } from "react";
import type { IconName } from "@antfabric/ui-core";
import { extendTailwindMerge } from "tailwind-merge";
import { iconFor } from "../../../../packages/react/src/lib/icons";
import { twMergeConfig } from "../../../../packages/core/src/tw-merge-config";
import { defineVariants } from "../../../../packages/core/src/variants";

const twMerge = extendTailwindMerge(twMergeConfig as unknown as Parameters<typeof extendTailwindMerge>[0]);
const cn = (...parts: (string | false | null | undefined)[]) => twMerge(parts.filter(Boolean).join(" "));

export const realButtonVariants = defineVariants({
  slots: {
    root: "inline-flex items-center justify-center gap-2 rounded-pill font-sans font-semibold text-body transition-colors duration-fast ease-standard focus-visible:shadow-focus disabled:opacity-disabled",
    icon: "size-icon-md shrink-0",
  },
  variants: {
    variant: {
      primary: { root: "bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-active" },
      secondary: { root: "bg-card text-foreground-strong border border-border-muted hover:bg-accent active:bg-accent-active" },
      ghost: { root: "bg-transparent text-foreground hover:bg-accent active:bg-accent-active" },
      soft: { root: "bg-primary-soft text-primary-soft-foreground hover:bg-primary-soft-hover active:bg-primary-soft-hover" },
      ink: { root: "bg-inverse text-inverse-foreground hover:bg-primary hover:text-primary-foreground active:bg-primary-active" },
      destructive: { root: "bg-destructive text-destructive-foreground hover:bg-destructive-hover active:bg-destructive-hover" },
    },
    size: {
      sm: { root: "h-control-xs px-3" },
      md: { root: "h-control-md px-4" },
      lg: { root: "h-control-xl px-5" },
    },
    full: { true: { root: "self-stretch w-full" }, false: { root: "self-start" } },
  },
  defaultVariants: { variant: "primary", size: "md", full: false },
}, { merge: (c) => cn(c) });

type Glyph = ComponentType<{ "aria-hidden"?: boolean; "data-slot"?: string; className?: string }>;

export interface RealButtonProps {
  label: string;
  variant?: "primary" | "secondary" | "ghost" | "soft" | "ink" | "destructive";
  size?: "sm" | "md" | "lg";
  full?: boolean;
  iconLeading?: IconName;
  disabled?: boolean;
  className?: string;
  classNames?: { root?: string; icon?: string };
}

export function RealButton({ label, variant = "primary", size = "md", full = false, iconLeading, disabled = false, className, classNames }: RealButtonProps) {
  const s = realButtonVariants({ variant, size, full });
  const Leading = iconLeading ? ((typeof iconLeading === "string" ? iconFor(iconLeading) : iconLeading) as Glyph) : null;
  return (
    <button type="button" data-slot="root" disabled={disabled} className={cn(s.root, classNames?.root, className)}>
      {Leading && <Leading aria-hidden data-slot="icon" className={cn(s.icon, classNames?.icon)} />}
      <span>{label}</span>
    </button>
  );
}
